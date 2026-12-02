import {ServerResponse} from 'node:http';

import {BACK_FORWARD_CACHEABLE_DOCUMENT, documentMayUseBackForwardCache} from './back-forward-cache-policy';
import {CONTROLLED_CURRENT_JS_PREVIEW} from './controlled-current-js-preview';
import {isPublic1751Production} from './current-js-1751-public-production';

/**
 * Header Next.js 16 writes for a dynamic App Router page when the Node
 * response does not already have Cache-Control. On Vercel that function
 * header is what the browser receives.
 */
export const NEXT_DYNAMIC_PAGE_CACHE_CONTROL =
  'private, no-cache, no-store, max-age=0, must-revalidate';

type HeaderValue = string | number | readonly string[] | undefined;

function headerText(value: HeaderValue) {
  if (value === undefined) return '';
  return Array.isArray(value) ? value.join(', ') : String(value);
}

function isNonDocumentPath(pathname: string) {
  return pathname === '/api'
    || pathname.startsWith('/api/')
    || pathname.startsWith('/_next/')
    || pathname.startsWith('/flash-assets/')
    || pathname.startsWith('/current-js-preview-assets/')
    || pathname.startsWith('/lesson-backgrounds/');
}

/**
 * Replace only Next's dynamic document header. `private, no-store, max-age=0`
 * (proxy denials, static no-store) is left alone. Returns undefined when the
 * current header should stay as it is.
 */
export function relaxedDocumentCacheControl({
  allowBackForwardCache,
  cacheControl,
  contentType,
  pathname = '',
}: {
  allowBackForwardCache: boolean;
  cacheControl: HeaderValue;
  contentType: HeaderValue;
  pathname?: string;
}) {
  if (!allowBackForwardCache) return undefined;
  if (headerText(cacheControl) !== NEXT_DYNAMIC_PAGE_CACHE_CONTROL) return undefined;
  if (!headerText(contentType).toLowerCase().includes('text/html')) return undefined;
  if (isNonDocumentPath(pathname)) return undefined;
  return BACK_FORWARD_CACHEABLE_DOCUMENT;
}

export function publicDocumentMayUseBackForwardCache() {
  return documentMayUseBackForwardCache({
    previewArtifact: process.env.HELP_MATH_CONTROLLED_CURRENT_JS_PREVIEW_BUILD === CONTROLLED_CURRENT_JS_PREVIEW,
    public1751: isPublic1751Production(),
    localeFreeAsset: false,
    localeFreeAuthApi: false,
  });
}

function pathnameFromResponse(response: ServerResponse) {
  const request = (response as ServerResponse & {req?: {url?: string}}).req;
  const url = request?.url;
  if (!url) return '';
  try {
    return new URL(url, 'http://localhost').pathname;
  } catch {
    return '';
  }
}

let installed = false;
let allowBackForwardCache = publicDocumentMayUseBackForwardCache;
const originalSetHeader = ServerResponse.prototype.setHeader;

export function installDynamicDocumentCacheRelaxation(
  allow: () => boolean = publicDocumentMayUseBackForwardCache,
) {
  allowBackForwardCache = allow;
  if (installed) return;
  installed = true;
  ServerResponse.prototype.setHeader = function setHeaderWithDocumentCacheRelaxation(
    this: ServerResponse,
    name: string,
    value: string | number | readonly string[],
  ) {
    const result = originalSetHeader.call(this, name, value);
    const replacement = relaxedDocumentCacheControl({
      allowBackForwardCache: allowBackForwardCache(),
      cacheControl: this.getHeader('cache-control'),
      contentType: this.getHeader('content-type'),
      pathname: pathnameFromResponse(this),
    });
    if (replacement !== undefined) originalSetHeader.call(this, 'Cache-Control', replacement);
    return result;
  };
}

export function resetDynamicDocumentCacheRelaxationForTests() {
  ServerResponse.prototype.setHeader = originalSetHeader;
  installed = false;
  allowBackForwardCache = publicDocumentMayUseBackForwardCache;
}
