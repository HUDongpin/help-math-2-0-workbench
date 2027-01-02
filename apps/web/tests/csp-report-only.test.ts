import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';

import {NextRequest} from 'next/server';

import nextConfig from '../next.config';
import {
  CSP_REPORT_PATH,
  EMBEDDED_COURSE_ADAPTER_REPORT_ONLY_CSP,
  LOCAL_CLERK_CONNECT_SOURCES,
  LOCAL_CLERK_SCRIPT_SOURCES,
  pageReportOnlyCsp,
} from '../lib/csp-report-only';
import {isClerkLocalAuthConfigurationReady} from '../lib/clerk-local-auth-config';
import {
  createCspReportBudget,
  parseCspReports,
  redactBlocked,
  redactPath,
} from '../lib/csp-report.server';
import {config as proxyConfig, proxyForRequest} from '../proxy';
import {POST} from '../app/api/csp-report/route';

const nonceOf = (policy: string) => /'nonce-([^']+)'/u.exec(policy)?.[1];

test('document requests get a fresh nonce in a Report-Only header, forwarded to Next.js', async () => {
  const first = await proxyForRequest(new NextRequest('https://www.helpmath.ai/en'));
  const second = await proxyForRequest(new NextRequest('https://www.helpmath.ai/'));
  const a = first.headers.get('content-security-policy-report-only')!;
  const b = second.headers.get('content-security-policy-report-only')!;
  assert.ok(nonceOf(a) && nonceOf(b));
  assert.notEqual(nonceOf(a), nonceOf(b));
  assert.match(a, /script-src 'self' 'nonce-[^']+' 'strict-dynamic'/u);
  assert.match(a, new RegExp(`report-uri ${CSP_REPORT_PATH}`, 'u'));
  assert.doesNotMatch(a.split(';').find((d) => d.trim().startsWith('script-src'))!, /unsafe-inline/u);
  // Next.js reads the nonce from the forwarded request header.
  assert.equal(first.headers.get('x-middleware-request-content-security-policy-report-only'), a);
  assert.equal(second.headers.get('x-middleware-request-content-security-policy-report-only'), b);
  assert.equal(first.headers.get('x-middleware-request-x-nonce'), nonceOf(a));
});

test('asset requests do not get a page nonce policy', async () => {
  const response = await proxyForRequest(new NextRequest('https://www.helpmath.ai/flash-assets/missing.svg'));
  assert.equal(response.headers.get('content-security-policy-report-only'), null);
});

test('static fallback and embedded adapter policies remain separate', async () => {
  const rules = await nextConfig.headers!();
  const all = rules.flatMap((rule) => rule.headers.map((h) => ({source: rule.source, ...h})));
  const enforced = all.filter((h) => h.key === 'Content-Security-Policy');
  assert.equal(enforced.length >= 2, true);
  for (const h of enforced) {
    assert.doesNotMatch(h.value, /nonce-|report-uri|report-to/u);
    if (process.env.NODE_ENV !== 'production' || h.source.startsWith('/flash-assets/')) assert.match(h.value, /script-src 'self' 'unsafe-inline'/u);
  }
  const adapter = all.find((h) => h.source === '/flash-assets/courses/:path*' && h.key === 'Content-Security-Policy-Report-Only');
  assert.equal(adapter?.value, EMBEDDED_COURSE_ADAPTER_REPORT_ONLY_CSP);
  assert.match(EMBEDDED_COURSE_ADAPTER_REPORT_ONLY_CSP, /script-src 'self'; /u);
  assert.ok(all.some((h) => h.key === 'Reporting-Endpoints' && h.value.includes(CSP_REPORT_PATH)));
});

test('production page probe omits eval allowances', () => {
  assert.doesNotMatch(pageReportOnlyCsp('n', true), /unsafe-eval/u);
  assert.match(pageReportOnlyCsp('n', false), /unsafe-eval/u);
});

test('local Clerk origins enter the page CSP only when local auth is enabled', () => {
  assert.doesNotMatch(pageReportOnlyCsp('n', true), /clerk/u);
  assert.ok(pageReportOnlyCsp('n', false, true).includes(LOCAL_CLERK_SCRIPT_SOURCES.trim()));
  assert.ok(pageReportOnlyCsp('n', true, true).includes(LOCAL_CLERK_CONNECT_SOURCES.trim()));
});

test('production local Clerk cannot become ready, so clerkSyntheticBuild stays development-only', async () => {
  assert.equal(isClerkLocalAuthConfigurationReady({
    NODE_ENV: 'production',
    CLERK_LOCAL_AUTH_ENABLED: 'true',
    CLERK_LOCAL_AUTH_ORIGIN: 'http://127.0.0.1:3000/',
    CLERK_SECRET_KEY: 'sk_test_synthetic',
    NEXT_PUBLIC_CLERK_KEYLESS_DISABLED: 'true',
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: `pk_test_${Buffer.from('synthetic.clerk.accounts.dev$').toString('base64')}`,
  }), false);
  const nextConfigSource = await readFile(new URL('../next.config.ts', import.meta.url), 'utf8');
  assert.match(nextConfigSource, /HELP_MATH_CLERK_SYNTHETIC_BUILD[\s\S]*NODE_ENV === 'development'/u);
  const proxySource = await readFile(new URL('../proxy.ts', import.meta.url), 'utf8');
  assert.match(proxySource, /pageReportOnlyCsp\(nonce, process\.env\.NODE_ENV === 'production', isLocalAuthEnabled\(\)\)/u);
});

test('dotted HTML 404s use the branded document instead of a nonce-less Next error page', async () => {
  for (const path of ['/missing.htm', '/foo.html', '/foo.bar']) {
    const response = await proxyForRequest(new NextRequest('https://www.helpmath.ai' + path));
    assert.equal(response.status, 404, path);
    assert.match(await response.text(), /Page not found/u, path);
  }
  const documentMatcher = proxyConfig.matcher[0] ?? '';
  assert.match(documentMatcher, /js\|mjs\|cjs\|css/u);
  assert.doesNotMatch(documentMatcher, /\.\*\\\.\.\*/u);
});

test('reports are redacted: origin only, path only, no samples', () => {
  assert.equal(redactBlocked('https://evil.example/x.js?token=1'), 'https://evil.example');
  assert.equal(redactBlocked('inline'), 'inline');
  assert.equal(redactPath('https://www.helpmath.ai/en/courses/3/2?email=a@b.c#x'), '/en/courses/3/2');
  const [legacy] = parseCspReports({'csp-report': {
    'document-uri': 'https://www.helpmath.ai/es?name=kid',
    'violated-directive': 'script-src-elem',
    'effective-directive': 'script-src-elem',
    'blocked-uri': 'inline',
    'script-sample': 'alert("secret")',
    'line-number': 3,
  }});
  assert.deepEqual(legacy, {directive: 'script-src-elem', blocked: 'inline', documentPath: '/es', sourcePath: null, line: 3, disposition: 'report'});
  const modern = parseCspReports([{type: 'csp-violation', user_agent: 'UA', body: {documentURL: 'https://www.helpmath.ai/', effectiveDirective: 'img-src', blockedURL: 'https://cdn.example/a.png', sample: 'x', disposition: 'report'}}, {type: 'deprecation', body: {}}]);
  assert.equal(modern.length, 1);
  assert.equal(JSON.stringify(modern).includes('UA'), false);
  assert.equal(JSON.stringify(legacy).includes('secret'), false);
});

test('budget is global per instance and resets each minute', () => {
  let now = 0;
  const budget = createCspReportBudget(3, () => now);
  assert.equal(budget(2), 2);
  assert.equal(budget(5), 1);
  assert.equal(budget(1), 0);
  now = 60_000;
  assert.equal(budget(1), 1);
});

test('report route logs redacted lines and rejects bad input', async () => {
  const logged: string[] = [];
  const original = console.info;
  console.info = (line: string) => logged.push(line);
  try {
    const ok = await POST(new Request('https://www.helpmath.ai/api/csp-report', {
      method: 'POST',
      headers: {'content-type': 'application/csp-report'},
      body: JSON.stringify({'csp-report': {'document-uri': 'https://www.helpmath.ai/en?q=1', 'effective-directive': 'script-src', 'blocked-uri': 'inline'}}),
    }));
    assert.equal(ok.status, 204);
    assert.equal(logged.length, 1);
    assert.match(logged[0]!, /^csp-report-only \{"directive":"script-src","blocked":"inline","documentPath":"\/en"/u);
    assert.equal((await POST(new Request('https://x/api/csp-report', {method: 'POST', headers: {'content-type': 'text/plain'}, body: '{}'}))).status, 415);
    assert.equal((await POST(new Request('https://x/api/csp-report', {method: 'POST', headers: {'content-type': 'application/json'}, body: '{'}))).status, 400);
    assert.equal((await POST(new Request('https://x/api/csp-report', {method: 'POST', headers: {'content-type': 'application/json'}, body: 'x'.repeat(17_000)}))).status, 413);
    assert.equal((await POST(new Request('https://x/api/csp-report', {method: 'POST', headers: {'content-type': 'application/json'}, body: '{}'}))).status, 400);
    assert.equal((await POST(new Request('https://x/api/csp-report', {method: 'POST', headers: {'content-type': 'application/reports+json'}, body: '[{"type":"deprecation","body":{}}]'}))).status, 400);
    // A chunked body with no Content-Length is still capped while streaming.
    let pulled = 0;
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        pulled += 1;
        if (pulled > 100) return controller.close();
        controller.enqueue(new Uint8Array(1024).fill(32));
      },
    });
    const chunked = await POST(new Request('https://x/api/csp-report', {method: 'POST', headers: {'content-type': 'application/json'}, body: stream, duplex: 'half'} as RequestInit));
    assert.equal(chunked.status, 413);
    assert.ok(pulled < 30, `read ${pulled} chunks`);
  } finally {
    console.info = original;
  }
});

test('production EN/ES documents enforce unique nonces, ignoring client overrides', async () => {
  const env = process.env as Record<string, string | undefined>;
  const previous = env.NODE_ENV;
  env.NODE_ENV = 'production';
  const seen = new Set();
  try {
    for (const path of ['/', '/es', '/courses/4/3', '/es/courses/4/3']) {
      const response = await proxyForRequest(new NextRequest('https://www.helpmath.ai' + path, {
        headers: {'x-nonce': 'caller', 'content-security-policy': "script-src 'nonce-caller'"},
      }));
      const policy = response.headers.get('content-security-policy')!;
      const nonce = nonceOf(policy);
      assert.ok(nonce && nonce !== 'caller' && !seen.has(nonce));
      seen.add(nonce);
      assert.equal(response.headers.get('x-middleware-request-content-security-policy'), policy);
      assert.equal(response.headers.get('x-middleware-request-x-nonce'), nonce);
      assert.equal(nonceOf(response.headers.get('content-security-policy-report-only')!), nonce);
      assert.doesNotMatch(policy.match(/script-src [^;]+/u)![0], /unsafe-inline|unsafe-eval/u);
    }
  } finally {
    if (previous === undefined) delete env.NODE_ENV;
    else env.NODE_ENV = previous;
  }
});
