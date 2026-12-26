export type BoundedBodyReadFailure =
  | 'too-large'
  | 'invalid-utf8'
  | 'stream';

/** Contains only a failure class and observed byte count, never body content. */
export class BoundedBodyReadError extends Error {
  constructor(
    readonly failure: BoundedBodyReadFailure,
    readonly bytesRead: number,
  ) {
    super(`Bounded body read failed: ${failure}`);
    this.name = 'BoundedBodyReadError';
  }
}

export interface BoundedUtf8Body {
  readonly bytesRead: number;
  readonly text: string;
}

/**
 * Read and decode a web body incrementally. The underlying stream is cancelled
 * as soon as the next chunk crosses the byte cap or contains invalid UTF-8.
 */
export async function readBoundedUtf8Body(
  body: ReadableStream<Uint8Array> | null,
  maxBytes: number,
): Promise<BoundedUtf8Body> {
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 0) {
    throw new TypeError('Bounded body limit must be a non-negative integer');
  }
  if (!body) return Object.freeze({bytesRead: 0, text: ''});

  const reader = body.getReader();
  const decoder = new TextDecoder('utf-8', {fatal: true});
  const textParts: string[] = [];
  let bytesRead = 0;
  try {
    while (true) {
      let result: ReadableStreamReadResult<Uint8Array>;
      try {
        result = await reader.read();
      } catch {
        throw new BoundedBodyReadError('stream', bytesRead);
      }
      if (result.done) break;

      const chunk = result.value;
      const nextByteCount = bytesRead + chunk.byteLength;
      if (!Number.isSafeInteger(nextByteCount) || nextByteCount > maxBytes) {
        void reader.cancel().catch(() => undefined);
        throw new BoundedBodyReadError('too-large', nextByteCount);
      }
      bytesRead = nextByteCount;
      try {
        textParts.push(decoder.decode(chunk, {stream: true}));
      } catch {
        void reader.cancel().catch(() => undefined);
        throw new BoundedBodyReadError('invalid-utf8', bytesRead);
      }
    }
  } finally {
    reader.releaseLock();
  }

  try {
    textParts.push(decoder.decode());
  } catch {
    throw new BoundedBodyReadError('invalid-utf8', bytesRead);
  }
  return Object.freeze({bytesRead, text: textParts.join('')});
}
