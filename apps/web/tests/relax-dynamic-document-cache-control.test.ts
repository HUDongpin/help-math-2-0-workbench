import assert from 'node:assert/strict';
import {IncomingMessage, ServerResponse} from 'node:http';
import {Socket} from 'node:net';
import {after} from 'node:test';
import test from 'node:test';

import {BACK_FORWARD_CACHEABLE_DOCUMENT} from '../lib/back-forward-cache-policy';
import {
  NEXT_DYNAMIC_PAGE_CACHE_CONTROL,
  installDynamicDocumentCacheRelaxation,
  relaxedDocumentCacheControl,
  resetDynamicDocumentCacheRelaxationForTests,
} from '../lib/relax-dynamic-document-cache-control.server';

after(() => {
  resetDynamicDocumentCacheRelaxationForTests();
});

test('dynamic HTML documents become private, no-cache when bfcache is allowed', () => {
  assert.equal(relaxedDocumentCacheControl({
    allowBackForwardCache: true,
    cacheControl: NEXT_DYNAMIC_PAGE_CACHE_CONTROL,
    contentType: 'text/html; charset=utf-8',
    pathname: '/courses/4/3',
  }), BACK_FORWARD_CACHEABLE_DOCUMENT);
  assert.equal(relaxedDocumentCacheControl({
    allowBackForwardCache: true,
    cacheControl: NEXT_DYNAMIC_PAGE_CACHE_CONTROL,
    contentType: 'text/html; charset=utf-8',
    pathname: '/',
  }), BACK_FORWARD_CACHEABLE_DOCUMENT);
});

test('no-store denials, assets, and disallowed documents stay unchanged', () => {
  const kept = [
    {
      cacheControl: 'private, no-store, max-age=0',
      contentType: 'text/html; charset=utf-8',
      pathname: '/library',
    },
    {
      cacheControl: NEXT_DYNAMIC_PAGE_CACHE_CONTROL,
      contentType: 'text/html; charset=utf-8',
      pathname: '/courses/4/3',
      allowBackForwardCache: false,
    },
    {
      cacheControl: NEXT_DYNAMIC_PAGE_CACHE_CONTROL,
      contentType: 'application/javascript; charset=utf-8',
      pathname: '/flash-assets/courses/course-g04-l10-rw-002/canvas-renderer.js',
    },
    {
      cacheControl: NEXT_DYNAMIC_PAGE_CACHE_CONTROL,
      contentType: 'text/html; charset=utf-8',
      pathname: '/api/auth/session',
    },
    {
      cacheControl: NEXT_DYNAMIC_PAGE_CACHE_CONTROL,
      contentType: 'text/x-component',
      pathname: '/courses/4/3',
    },
    {
      cacheControl: 'private, no-cache',
      contentType: 'text/html; charset=utf-8',
      pathname: '/en',
    },
  ] as const;
  for (const item of kept) {
    assert.equal(relaxedDocumentCacheControl({
      allowBackForwardCache: 'allowBackForwardCache' in item ? item.allowBackForwardCache : true,
      cacheControl: item.cacheControl,
      contentType: item.contentType,
      pathname: item.pathname,
    }), undefined, item.pathname);
  }
});

function responseFor(url: string) {
  const response = new ServerResponse(new IncomingMessage(new Socket()));
  Object.defineProperty(response, 'req', {configurable: true, value: {url}});
  return response;
}

test('the Node response rewrite follows either header order and leaves other headers', () => {
  resetDynamicDocumentCacheRelaxationForTests();
  installDynamicDocumentCacheRelaxation(() => true);
  const response = responseFor('/courses/4/3');
  response.setHeader('Cache-Control', NEXT_DYNAMIC_PAGE_CACHE_CONTROL);
  assert.equal(response.getHeader('cache-control'), NEXT_DYNAMIC_PAGE_CACHE_CONTROL);
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  assert.equal(response.getHeader('cache-control'), BACK_FORWARD_CACHEABLE_DOCUMENT);
  assert.equal(response.getHeader('content-type'), 'text/html; charset=utf-8');

  const reversed = responseFor('/en');
  reversed.setHeader('Content-Type', 'text/html; charset=utf-8');
  reversed.setHeader('Cache-Control', NEXT_DYNAMIC_PAGE_CACHE_CONTROL);
  assert.equal(reversed.getHeader('cache-control'), BACK_FORWARD_CACHEABLE_DOCUMENT);

  const denial = responseFor('/library');
  denial.setHeader('Content-Type', 'text/html; charset=utf-8');
  denial.setHeader('Cache-Control', 'private, no-store, max-age=0');
  assert.equal(denial.getHeader('cache-control'), 'private, no-store, max-age=0');
});

test('a disallowed build does not rewrite the dynamic header', () => {
  resetDynamicDocumentCacheRelaxationForTests();
  installDynamicDocumentCacheRelaxation(() => false);
  const response = responseFor('/');
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.setHeader('Cache-Control', NEXT_DYNAMIC_PAGE_CACHE_CONTROL);
  assert.equal(response.getHeader('cache-control'), NEXT_DYNAMIC_PAGE_CACHE_CONTROL);
});
