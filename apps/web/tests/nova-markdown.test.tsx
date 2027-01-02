import assert from 'node:assert/strict';
import test from 'node:test';
import {renderToStaticMarkup} from 'react-dom/server';

import {NovaMarkdown} from '../components/nova-markdown';

test('Nova renders inline and display math through the shared KaTeX dependency', () => {
  const inline = renderToStaticMarkup(<NovaMarkdown text="Square $x^2$." />);
  assert.match(inline, /class="katex"/u);
  assert.match(inline, /<msup>/u);
  assert.doesNotMatch(inline, /katex-display|katex-error/u);

  const display = renderToStaticMarkup(<NovaMarkdown text={String.raw`$$\frac{1}{2}$$`} />);
  assert.match(display, /class="katex-display"/u);
  assert.match(display, /<mfrac>/u);
  assert.doesNotMatch(display, /katex-error/u);
});

test('Nova keeps link text and math without embedding remote links or images', () => {
  const html = renderToStaticMarkup(
    <NovaMarkdown text="See [the fraction](https://example.org) $1/2$ ![picture](https://example.org/image.png)" />,
  );
  assert.match(html, /the fraction/u);
  assert.match(html, /<math\b/u);
  assert.doesNotMatch(html, /<(?:a|img)\b|example\.org/u);
});
