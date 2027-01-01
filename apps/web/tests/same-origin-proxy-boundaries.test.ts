import assert from 'node:assert/strict';
import test from 'node:test';
import {isSameOriginServerRequest} from '../lib/same-origin-request.server';

const publicOrigin = 'https://www.helpmath.ai';
const publicUrl = `${publicOrigin}/api/learning-events`;
const internalUrl = 'http://internal:3000/api/learning-events';
interface BoundaryCase {
  name: string;
  url?: string;
  origin?: string | null;
  headers?: Record<string, string>;
  allowed: boolean;
}
const cases: BoundaryCase[] = [
  {name: 'direct HTTPS authority', allowed: true},
  {name: 'explicit default HTTPS port in Host', headers: {host: 'www.helpmath.ai:443'}, allowed: true},
  {name: 'forwarded browser authority over internal URL', url: internalUrl, headers: {'x-forwarded-host': 'www.helpmath.ai', 'x-forwarded-proto': 'https'}, allowed: true},
  {name: 'first authority in a trusted proxy chain', url: internalUrl, headers: {'x-forwarded-host': 'www.helpmath.ai, internal:3000', 'x-forwarded-proto': 'https, http'}, allowed: true},
  {name: 'direct localhost HTTP', url: 'http://localhost:3100/api/nova', origin: 'http://localhost:3100', allowed: true},
  {name: 'direct IPv4 loopback HTTP', url: 'http://127.0.0.1:3100/api/nova', origin: 'http://127.0.0.1:3100', allowed: true},
  {name: 'direct IPv6 loopback HTTP', url: 'http://[::1]:3100/api/nova', origin: 'http://[::1]:3100', allowed: true},
  {name: 'browser same-origin metadata', headers: {'sec-fetch-site': 'same-origin'}, allowed: true},
  {name: 'browser none metadata with required Origin', headers: {'sec-fetch-site': 'none'}, allowed: true},
  {name: 'missing Origin', origin: null, allowed: false},
  {name: 'null Origin', origin: 'null', allowed: false},
  {name: 'cross-origin Origin', origin: 'https://attacker.example', allowed: false},
  {name: 'same-site fetch metadata', headers: {'sec-fetch-site': 'same-site'}, allowed: false},
  {name: 'cross-site fetch metadata', headers: {'sec-fetch-site': 'cross-site'}, allowed: false},
  {name: 'public plain HTTP', url: 'http://www.helpmath.ai/api/nova', origin: 'http://www.helpmath.ai', allowed: false},
  {name: 'loopback port mismatch', url: 'http://localhost:3100/api/nova', origin: 'http://localhost:3101', allowed: false},
  {name: 'loopback alias mismatch', url: 'http://localhost:3100/api/nova', origin: 'http://127.0.0.1:3100', allowed: false},
  {name: 'Origin with trailing path slash', origin: `${publicOrigin}/`, allowed: false},
  {name: 'Origin with a path', origin: `${publicOrigin}/api`, allowed: false},
  {name: 'Origin with credentials', origin: 'https://user@www.helpmath.ai', allowed: false},
  {name: 'Origin with query', origin: `${publicOrigin}?x=1`, allowed: false},
  {name: 'Origin with fragment', origin: `${publicOrigin}#x`, allowed: false},
  {name: 'empty forwarded Host does not fall through', headers: {'x-forwarded-host': ''}, allowed: false},
  {name: 'empty first forwarded Host does not select later value', headers: {'x-forwarded-host': ', www.helpmath.ai'}, allowed: false},
  {name: 'Host authority list is ambiguous', headers: {host: 'www.helpmath.ai, internal:3000'}, allowed: false},
  {name: 'Host with credentials', headers: {host: 'user@www.helpmath.ai'}, allowed: false},
  {name: 'Host with path', headers: {host: 'www.helpmath.ai/path'}, allowed: false},
  {name: 'Host with fragment', headers: {host: 'www.helpmath.ai#x'}, allowed: false},
  {name: 'Host with invalid port', headers: {host: 'www.helpmath.ai:65536'}, allowed: false},
  {name: 'empty forwarded protocol does not fall through', headers: {'x-forwarded-proto': ''}, allowed: false},
  {name: 'non-HTTP forwarded protocol', headers: {'x-forwarded-proto': 'ftp'}, allowed: false},
  {name: 'forwarded protocol mismatches browser Origin', headers: {'x-forwarded-proto': 'http'}, allowed: false},
];
for (const {name, url = publicUrl, origin = publicOrigin, headers = {}, allowed} of cases) {
  test(`same-origin proxy boundary: ${name}`, () => {
    const request = new Request(url, {headers: {...headers, ...(origin === null ? {} : {origin})}});
    assert.equal(isSameOriginServerRequest(request), allowed);
  });
}
