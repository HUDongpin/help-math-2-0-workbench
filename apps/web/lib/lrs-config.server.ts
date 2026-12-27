export interface PreviousLrsIdentityKey {
  readonly secret: string;
  readonly retiredAtMs: number;
}

export const DEFAULT_LRS_XAPI_VERSION = '1.0.3' as const;
export const DEFAULT_LRS_REQUEST_TIMEOUT_MS = 8_000;

export interface LrsConfig {
  readonly endpoint: string;
  readonly username: string;
  readonly password: string;
  readonly xapiVersion: typeof DEFAULT_LRS_XAPI_VERSION;
  readonly actorHmacSecret: string;
  readonly previousIdentityKeys?: readonly PreviousLrsIdentityKey[];
  readonly requestTimeoutMs: number;
}

export type LrsConfigResult =
  | Readonly<{ok: true; config: LrsConfig}>
  | Readonly<{
      ok: false;
      reason:
        | 'disabled'
        | 'missing-credentials'
        | 'invalid-endpoint'
        | 'invalid-version'
        | 'invalid-actor-secret'
        | 'invalid-previous-identity-keys'
        | 'invalid-timeout';
    }>;

function isEnabled(value: string | undefined): boolean {
  return value?.trim().toLowerCase() === 'true';
}

function normalizeEndpoint(value: string): string | null {
  let endpoint: URL;
  try {
    endpoint = new URL(value);
  } catch {
    return null;
  }

  if (
    endpoint.protocol !== 'https:' ||
    endpoint.username ||
    endpoint.password ||
    endpoint.search ||
    endpoint.hash
  ) {
    return null;
  }

  if (!endpoint.pathname.endsWith('/')) endpoint.pathname += '/';
  return endpoint.toString();
}

// Previous keys only verify already-issued bindings. A retirement timestamp
// bounds their authority; they can never mint a later 180-day identity window.
function previousIdentityKeys(raw: string | undefined): readonly PreviousLrsIdentityKey[] | null {
  if (raw === undefined) return [];
  if (Buffer.byteLength(raw, 'utf8') > 16_384) return null;
  try {
    const entries: unknown = JSON.parse(raw);
    if (!Array.isArray(entries) || entries.length > 3) return null;
    const keys: PreviousLrsIdentityKey[] = [];
    const seen = new Set<string>();
    for (const entry of entries) {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry) ||
          Object.keys(entry).some(key => key !== 'secret' && key !== 'retiredAt') ||
          typeof entry.secret !== 'string' || entry.secret !== entry.secret.trim() ||
          Buffer.byteLength(entry.secret, 'utf8') < 32 || Buffer.byteLength(entry.secret, 'utf8') > 4_096 ||
          seen.has(entry.secret) || typeof entry.retiredAt !== 'string') return null;
      const retiredAtMs = Date.parse(entry.retiredAt);
      if (!Number.isSafeInteger(retiredAtMs) || retiredAtMs < 0 ||
          new Date(retiredAtMs).toISOString() !== entry.retiredAt ||
          retiredAtMs > Date.now() + 5 * 60_000) return null;
      seen.add(entry.secret);
      keys.push(Object.freeze({secret: entry.secret, retiredAtMs}));
    }
    return Object.freeze(keys);
  } catch {
    return null;
  }
}

/** Loads only the explicit server-side LRS variables. No aliases are accepted. */
export function loadLrsConfig(
  environment: NodeJS.ProcessEnv = process.env,
): LrsConfigResult {
  if (!isEnabled(environment.LRS_ENABLED)) {
    return {ok: false, reason: 'disabled'};
  }

  const endpointValue = environment.LRS_ENDPOINT?.trim();
  const username = environment.LRS_USERNAME?.trim();
  const password = environment.LRS_PASSWORD?.trim();
  if (!endpointValue || !username || !password) {
    return {ok: false, reason: 'missing-credentials'};
  }

  const endpoint = normalizeEndpoint(endpointValue);
  if (!endpoint) return {ok: false, reason: 'invalid-endpoint'};

  const xapiVersion = (
    environment.LRS_XAPI_VERSION?.trim() || DEFAULT_LRS_XAPI_VERSION
  );
  if (xapiVersion !== DEFAULT_LRS_XAPI_VERSION) {
    return {ok: false, reason: 'invalid-version'};
  }

  const actorHmacSecret = environment.LRS_ACTOR_HMAC_SECRET?.trim();
  if (!actorHmacSecret || Buffer.byteLength(actorHmacSecret, 'utf8') < 32) {
    return {ok: false, reason: 'invalid-actor-secret'};
  }

  const previousKeys = previousIdentityKeys(environment.LRS_IDENTITY_PREVIOUS_KEYS);
  if (!previousKeys) return {ok: false, reason: 'invalid-previous-identity-keys'};

  const timeoutText = environment.LRS_REQUEST_TIMEOUT_MS?.trim();
  const requestTimeoutMs = timeoutText
    ? Number(timeoutText)
    : DEFAULT_LRS_REQUEST_TIMEOUT_MS;
  if (
    !Number.isInteger(requestTimeoutMs) ||
    requestTimeoutMs < 1_000 ||
    requestTimeoutMs > 20_000
  ) {
    return {ok: false, reason: 'invalid-timeout'};
  }

  return {
    ok: true,
    config: Object.freeze({
      endpoint,
      username,
      password,
      xapiVersion: DEFAULT_LRS_XAPI_VERSION,
      actorHmacSecret,
      previousIdentityKeys: previousKeys,
      requestTimeoutMs,
    }),
  };
}
