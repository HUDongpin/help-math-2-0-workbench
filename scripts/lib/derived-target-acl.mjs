import {execFile} from 'node:child_process';
import {promisify} from 'node:util';

const execFileAsync = promisify(execFile);
// Atomic replacement does not copy an existing target's ACL. Refuse that
// unsupported metadata before acquiring staging, rather than discard a rule
// that still permits this process's ordinary write authorization probe.
export async function assertDerivedTargetHasNoAcl(file) {
  const flags = process.platform === 'darwin' ? '-ldeO' : '-ld';
  if (!['darwin', 'linux'].includes(process.platform)) {
    throw Object.assign(new Error(`${file}: target ACL inspection is unsupported on this platform`), {code: 'DERIVED_ACL_INSPECTION_UNSUPPORTED'});
  }
  const {stdout, stderr} = await execFileAsync('/bin/ls', [flags, '--', file], {
    encoding: 'utf8', env: {LC_ALL: 'C', LANG: 'C', PATH: '/usr/bin:/bin'},
    maxBuffer: 64 * 1024, timeout: 5_000,
  });
  const lines = stdout.split(/\r?\n/u), first = lines.find(line => line.trim().length > 0);
  const mode = first?.trimStart().split(/\s+/u)[0];
  if (stderr !== '' || !/^[dl-][rwxstST-]{9}[@+]?$/u.test(mode ?? '')) {
    throw Object.assign(new Error(`${file}: could not establish target ACL metadata`), {code: 'DERIVED_ACL_INSPECTION_UNSUPPORTED'});
  }
  // Darwin can show @ when xattrs coexist with an ACL; numbered ACL rows
  // remain authoritative. An @ marker alone is not itself an ACL.
  if (mode.endsWith('+') || lines.slice(1).some(line => /^\s*\d+:\s/u.test(line))) {
    throw Object.assign(new Error(`${file}: cannot replace a target carrying an extended ACL`), {code: 'DERIVED_TARGET_ACL_UNSUPPORTED'});
  }
}
