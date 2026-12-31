import assert from 'node:assert/strict';
import test from 'node:test';
import {renderToStaticMarkup} from 'react-dom/server';

import {Link, LocaleProvider} from '../i18n/navigation';

function renderedHref(href: string, locale: 'en' | 'es', target?: 'en' | 'es') {
  const markup = renderToStaticMarkup(
    <LocaleProvider locale={locale}><Link href={href} locale={target}>Test</Link></LocaleProvider>,
  );
  return /href="([^"]*)"/.exec(markup)?.[1];
}

test('localized root links preserve query and fragment without duplicating a locale', () => {
  for (const prefix of ['', '/en', '/es']) {
    const pathname = prefix || '/';
    assert.equal(renderedHref(`${pathname}?mode=focus#main-content`, 'es'), '/es?mode=focus#main-content');
    assert.equal(renderedHref(`${pathname}?mode=focus#main-content`, 'en'), '/?mode=focus#main-content');
    assert.equal(renderedHref(`${pathname}#main-content`, 'es'), '/es#main-content');
    assert.equal(renderedHref(`${pathname}#main-content`, 'en'), '/#main-content');
  }
});

test('localized lesson links and an explicit target locale keep their suffix', () => {
  assert.equal(renderedHref('/es/courses/3/2?mode=focus#lesson', 'en'), '/courses/3/2?mode=focus#lesson');
  assert.equal(renderedHref('/en/courses/4/5?mode=focus#lesson', 'en', 'es'), '/es/courses/4/5?mode=focus#lesson');
  assert.equal(renderedHref('/courses/4/5?return=%2Fes%3Fmode%3Dfocus', 'es'), '/es/courses/4/5?return=%2Fes%3Fmode%3Dfocus');
});

test('localization preserves external, relative, anchor-only and unrelated prefix links', () => {
  for (const href of ['https://example.invalid/es?q=1', '//example.invalid/es', 'mailto:test@example.invalid', '#lesson', 'courses/3/2']) {
    assert.equal(renderedHref(href, 'es'), href);
  }
  assert.equal(renderedHref('/estate?q=1', 'es'), '/es/estate?q=1');
  assert.equal(renderedHref('/english#lesson', 'en'), '/english#lesson');
});
