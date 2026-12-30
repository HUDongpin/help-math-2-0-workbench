import {createHash} from 'node:crypto';
import {lstatSync, readFileSync} from 'node:fs';
import {join} from 'node:path';

// Only the public player of the last live classroom before this update.
// Its generated JS contains the exact deployment hostname. Keep that old
// URL usable by existing tabs, without changing the new player or its URLs.
export const previousPlayer = {
  filename: 'static/chunks/45410.121cc6c1ad73bf97.js',
  hostname: 'helpmath-482ohj8i8-peter-dongpin-hu-s-projects.vercel.app',
  sha256: '6ddde47d42cf0cf77709caea0f9c0c13d8819f70740608232e3dd3153e919a88',
  filenamesSha256: 'e3fa17f5839d6aeec6a818955e6a3cf034082548656ad84e7a8e5d6800951360',
  otherFilesSha256: '00b826bb4281260eea22cdca9a0d121a8da2d1dd29c7929a08f149a6b5d9f672',
} as const;

export function restorePlayerBytes(
  source: Buffer,
  currentHost: string,
  previous: {hostname: string; sha256: string},
): Buffer | null {
  if (!currentHost || currentHost === previous.hostname) return null;
  const token = Buffer.from(JSON.stringify(currentHost));
  const start = source.indexOf(token);
  if (start < 0 || start !== source.lastIndexOf(token)) return null;
  const copy = Buffer.concat([
    source.subarray(0, start),
    Buffer.from(JSON.stringify(previous.hostname)),
    source.subarray(start + token.length),
  ]);
  // Any change beyond that one string invalidates the entire copy.
  return createHash('sha256').update(copy).digest('hex') === previous.sha256 ? copy : null;
}

const playerPath = /^static\/chunks\/45410\.[0-9a-f]{16}\.js$/u;
const sha256 = (bytes: Buffer | string) => createHash('sha256').update(bytes).digest('hex');

// Never attach a previous player to an unrelated lesson build. A mismatch
// produces no compatibility record and cannot qualify for this rollout.
export function previousPlayerAsset(
  files: readonly string[],
  shared: readonly string[],
  host: string,
  readAsset: (filename: string) => Buffer,
) {
  const players = files.filter(name => playerPath.test(name));
  const active = players[0];
  if (players.length !== 1 || !shared.includes(active) || files.includes(previousPlayer.filename)) return null;
  const others = files.filter(name => name !== active).sort();
  const otherDigest = sha256(others.join('\n'));
  console.info(`Classroom common URLs: ${others.length} SHA-256 ${otherDigest}`);
  if (others.length !== 4227 || otherDigest !== previousPlayer.otherFilesSha256) return null;
  const current = readAsset(active);
  const prior = restorePlayerBytes(current, host, previousPlayer);
  return prior ? {active, activeSha256: sha256(current), prior} : null;
}

// Read the emitted manifest and both player files from disk. The active
// manifest must refer exclusively to the current deployment's player.
export function verifyPlayerOutput(
  output: string,
  asset: NonNullable<ReturnType<typeof previousPlayerAsset>>,
) {
  const manifest: Record<string, {files: string[]}> =
    JSON.parse(readFileSync(join(output, 'react-loadable-manifest.json'), 'utf8'));
  const files = [...new Set(Object.values(manifest).flatMap(entry => entry.files))].sort();
  const others = files.filter(name => name !== asset.active);
  const retained = [...others, previousPlayer.filename].sort();
  if (files.length !== 4228 || others.length !== 4227 || files.includes(previousPlayer.filename) ||
      sha256(others.join('\n')) !== previousPlayer.otherFilesSha256 ||
      sha256(retained.join('\n')) !== previousPlayer.filenamesSha256) {
    throw new Error('Classroom filename inventory changed during emit');
  }
  const union = [...files, previousPlayer.filename].sort();
  for (const name of union) {
    if (!lstatSync(join(output, name)).isFile()) throw new Error('Missing classroom asset');
  }
  const earlier = readFileSync(join(output, previousPlayer.filename));
  const current = readFileSync(join(output, asset.active));
  if (!earlier.equals(asset.prior) || sha256(earlier) !== previousPlayer.sha256 ||
      sha256(current) !== asset.activeSha256) throw new Error('Classroom player changed during emit');
  console.info(`Classroom current player: ${asset.active} SHA-256 ${asset.activeSha256}`);
  console.info(`Classroom previous player: ${previousPlayer.filename} SHA-256 ${sha256(earlier)}`);
  console.info(`Classroom retained URLs: ${retained.length} SHA-256 ${sha256(retained.join('\n'))}`);
  console.info(`Classroom available URLs: ${union.length} SHA-256 ${sha256(union.join('\n'))}`);
}
