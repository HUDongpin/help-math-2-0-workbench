import {randomUUID} from 'node:crypto';
import {link, lstat, mkdir, open, readFile, rename, unlink} from 'node:fs/promises';
import path from 'node:path';

const sameNode = (left, right) => left.dev === right.dev && left.ino === right.ino;
const changedStage = () => Object.assign(new Error('Atomic publication staging changed before commit'), {code:'ATOMIC_STAGE_CHANGED'});

// Single-file publication; create-only callers never replace an existing file.
// syncFile flushes the staged file before commit; it does not sync the directory.
// beforeCommit lets a guarded caller recheck its captured target just before commit.
// Hard-exit staging remains uncommitted history; there is no global orphan sweep.
export async function writeAtomicFile(file, contents, {mode, overwrite = true, syncFile = false, beforeCommit} = {}) {
  await mkdir(path.dirname(file), {recursive:true});
  const temporary = path.join(path.dirname(file), `.${path.basename(file)}.${process.pid}.${randomUUID()}.tmp`);
  const expected = Buffer.isBuffer(contents) ? contents : Buffer.from(contents);
  let handle;
  let owned;
  let written = false;
  let preserve = false;
  let primary;
  try {
    handle = await open(temporary, 'wx', mode);
    owned = await handle.stat({bigint:true});
    if (mode !== undefined) await handle.chmod(mode);
    await handle.writeFile(contents);
    written = true;
    if (syncFile) await handle.sync();
    await handle.close();
    handle = null;
    const before = await lstat(temporary, {bigint:true});
    if (!before.isFile() || before.isSymbolicLink() || before.nlink !== 1n || !sameNode(before, owned)) {
      preserve = true; throw changedStage();
    }
    const bytes = await readFile(temporary);
    const after = await lstat(temporary, {bigint:true});
    if (!after.isFile() || after.isSymbolicLink() || after.nlink !== 1n
      || !sameNode(after, owned) || after.size !== before.size || after.mtimeNs !== before.mtimeNs || !bytes.equals(expected)) {
      preserve = true; throw changedStage();
    }
    if (beforeCommit) await beforeCommit();
    if (overwrite) await rename(temporary, file);
    else await link(temporary, file);
  } catch (error) {primary = error;}
  const failures = primary ? [primary] : [];
  if (handle) {
    try {await handle.close();} catch (error) {failures.push(error);}
  }
  if (owned && !preserve) {
    try {
      const current = await lstat(temporary, {bigint:true});
      // Acquisition failure never grants cleanup ownership. A replaced inode
      // or changed completed write belongs to its new writer and stays intact.
      if (current.isFile() && !current.isSymbolicLink() && sameNode(current, owned)
        && (!written || (await readFile(temporary)).equals(expected))) await unlink(temporary);
    } catch (error) {if (error.code !== 'ENOENT') failures.push(error);}
  }
  if (failures.length === 1) throw failures[0];
  if (failures.length > 1) throw new AggregateError(failures, failures.map(error => error.message).join('; '));
}
