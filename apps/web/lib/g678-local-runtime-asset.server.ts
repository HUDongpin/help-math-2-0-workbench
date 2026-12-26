import 'server-only';

import {createHash} from 'node:crypto';
import {lstat, readFile, realpath} from 'node:fs/promises';
import path from 'node:path';

/** The locked identity of one stored object of the release pack. */
export interface G678LocalRuntimeAssetBinding {
  readonly animationId: string;
  readonly path: string;
  readonly bytes: number;
  readonly sha256: string;
  readonly url: string;
}

export interface G678ResolvedLocalRuntimeAsset {
  readonly bytes: Buffer;
  readonly sha256: string;
}

const digest = (bytes: Buffer) =>
  createHash('sha256').update(bytes).digest('hex');

async function pathHasOnlyRealDirectories(
  workspaceRoot: string,
  directory: string,
) {
  const relative = path.relative(workspaceRoot, directory);
  if (relative === '..' || relative.startsWith(`..${path.sep}`)) return false;
  let current = workspaceRoot;
  for (const segment of relative.split(path.sep).filter(Boolean)) {
    current = path.join(current, segment);
    const metadata = await lstat(current);
    if (metadata.isSymbolicLink() || !metadata.isDirectory()) return false;
  }
  return true;
}

export async function readBoundG678LocalRuntimeAsset({
  binding,
  workspaceRoot,
  runtimeRelativeRoot = 'objects',
}: {
  readonly binding: G678LocalRuntimeAssetBinding;
  readonly workspaceRoot: string;
  readonly runtimeRelativeRoot?: 'objects';
}): Promise<G678ResolvedLocalRuntimeAsset | undefined> {
  const allowedRoot = path.resolve(workspaceRoot, runtimeRelativeRoot);
  const target = path.resolve(workspaceRoot, binding.path);
  if (
    !binding.path.startsWith(`${runtimeRelativeRoot}/`) ||
    target === allowedRoot ||
    !target.startsWith(`${allowedRoot}${path.sep}`)
  ) return undefined;
  try {
    if (!await pathHasOnlyRealDirectories(workspaceRoot, path.dirname(target))) {
      return undefined;
    }
    const [workspaceRealPath, allowedRootRealPath, targetMetadata] = await Promise.all([
      realpath(workspaceRoot),
      realpath(allowedRoot),
      lstat(target),
    ]);
    if (
      workspaceRealPath !== path.resolve(workspaceRoot) ||
      allowedRootRealPath !== allowedRoot ||
      targetMetadata.isSymbolicLink() ||
      !targetMetadata.isFile() ||
      targetMetadata.nlink !== 1
    ) {
      return undefined;
    }
    const targetRealPath = await realpath(target);
    if (
      targetRealPath === allowedRootRealPath ||
      !targetRealPath.startsWith(`${allowedRootRealPath}${path.sep}`)
    ) return undefined;
    const bytes = await readFile(targetRealPath);
    const afterReadMetadata = await lstat(target);
    if (
      !await pathHasOnlyRealDirectories(workspaceRoot, path.dirname(target)) ||
      afterReadMetadata.isSymbolicLink() ||
      !afterReadMetadata.isFile() ||
      afterReadMetadata.nlink !== 1 ||
      afterReadMetadata.dev !== targetMetadata.dev ||
      afterReadMetadata.ino !== targetMetadata.ino ||
      afterReadMetadata.size !== targetMetadata.size ||
      afterReadMetadata.mtimeMs !== targetMetadata.mtimeMs
    ) return undefined;
    const [allowedRootRealPathAfterRead, targetRealPathAfterRead] =
      await Promise.all([realpath(allowedRoot), realpath(target)]);
    if (
      allowedRootRealPathAfterRead !== allowedRootRealPath ||
      targetRealPathAfterRead !== targetRealPath
    ) return undefined;
    const sha256 = digest(bytes);
    if (bytes.length !== binding.bytes || sha256 !== binding.sha256) {
      return undefined;
    }
    return Object.freeze({bytes, sha256});
  } catch {
    return undefined;
  }
}
