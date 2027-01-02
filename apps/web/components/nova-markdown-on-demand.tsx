'use client';

import dynamic from 'next/dynamic';

function PlainAnswer({text}: {text: string}) {
  return <p>{text}</p>;
}

/**
 * The math text renderer is large, so it stays out of the lesson player and the
 * home page and loads only when an answer is shown. Import this, never
 * `./nova-markdown` directly: a direct import also changes the classroom file
 * count that production builds check. If the files cannot load, show plain text.
 */
export const NovaMarkdown = dynamic<{text: string}>(() =>
  import('./nova-markdown').then(module => module.NovaMarkdown).catch(() => PlainAnswer));
