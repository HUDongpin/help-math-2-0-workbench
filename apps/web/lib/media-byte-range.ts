type ByteRange = Readonly<{start: number; end: number}>;

export function resolveByteRange(
  header: string | null,
  byteLength: number,
): ByteRange | null | 'unsatisfiable' {
  if (header === null) return null;
  const match = /^bytes=(\d*)-(\d*)$/u.exec(header);
  if (!match || (!match[1] && !match[2]) || byteLength < 1) {
    return 'unsatisfiable';
  }
  if (!match[1]) {
    const suffixLength = Number(match[2]);
    if (!Number.isSafeInteger(suffixLength) || suffixLength < 1) {
      return 'unsatisfiable';
    }
    return Object.freeze({
      start: Math.max(0, byteLength - suffixLength),
      end: byteLength - 1,
    });
  }
  const start = Number(match[1]);
  const requestedEnd = match[2] ? Number(match[2]) : byteLength - 1;
  if (
    !Number.isSafeInteger(start)
    || !Number.isSafeInteger(requestedEnd)
    || start < 0
    || start >= byteLength
    || requestedEnd < start
  ) {
    return 'unsatisfiable';
  }
  return Object.freeze({
    start,
    end: Math.min(requestedEnd, byteLength - 1),
  });
}
