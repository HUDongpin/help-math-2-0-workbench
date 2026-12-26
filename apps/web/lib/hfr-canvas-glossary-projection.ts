import {withSourceEntryMainProgress} from '../../../packages/demos/src/hfr/source-entry-main-progress';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import type {PageOnlyLessonGlossaryEntry} from './whole-lesson-player-descriptor';
import type {HfrPageMeta} from '../../../packages/demos/src/hfr/types';
import {hfrCanvasGlossaryBinding, hfrCanvasGlossaryEntries, hfrSourceHtmlGlossaryLinks} from '../../../packages/demos/src/hfr/source-canvas-glossary';


// Compact generated tables supply strings. Narrow them before handing entries to the web descriptor.
type CanvasEntry = Omit<PageOnlyLessonGlossaryEntry, 'source'> & {
  readonly source: Readonly<Record<'en' | 'es', Readonly<{assetId: string; path: string; sha256: string}>>>;
};
// These exact source requests have no matching MI dictionary entry.
// Bind the new, labelled text and its own source file to the original button.
const supplements = new Map<string, readonly [string, number, string]>([
  ['shared-geo001-l07-p003', ['g678-supplement-cubic-foot', 134, '3053234a7cba1e36447153846f64fe076322f006abe72bfda2c02e5984b00b74']],
  ['shared-geo001-l11-p018', ['g678-supplement-center-of-rotation', 19, '0aec28c3fe92bc9435e77107b20b4b8f484576ea2ed20329131f87bf30e9efd4']],
  ['shared-nms002-l09-p023', ['g678-supplement-inverse-property', 17, 'bc8577c2b15b402918ee6c0745958bbf973ae01dc302a034e0505cba73367e0e']],
  ['shared-nms002-l09-p026', ['g678-supplement-inverse-property', 18, '37b29f49b16d486381a230b2c2cc0de83ff8036960d97e0394fdfe9022c136bb']],
]);
const supplementalKey = (s: string) => s.startsWith('g678-supplement-');

/** Called after exact packet admission and source occurrence verification.
 * This is a current shared-host addition; the historical packet stays untouched. */
export function hfrCanvasGlossaryProjection(packet: Readonly<{
  source:Readonly<{sha256:string}>;
  entry:Readonly<{key:string;artifacts:Readonly<{data:Readonly<{sha256:string}>}>}>;
  meta:Readonly<Partial<HfrPageMeta>>;
}>) {
  const descriptorEntries: readonly CanvasEntry[] | undefined = hfrCanvasGlossaryEntries(packet.entry.key);
  const expected = supplements.get(packet.entry.key);
  if (!descriptorEntries) {
    assert(!expected, 'Missing additional glossary entry');
    return undefined;
  }
  assert.equal(packet.meta.key,packet.entry.key,'Canvas glossary packet identity');
  const binding=hfrCanvasGlossaryBinding(withSourceEntryMainProgress(packet.meta));
  assert(binding,'Canvas glossary binding');
  assert.equal(packet.source.sha256,binding.sourceSwfSha256,'Canvas glossary original source');
  assert.equal(packet.entry.artifacts.data.sha256,binding.dataSha256,'Canvas glossary exact data');
  const extras = descriptorEntries.filter(e => supplementalKey(e.id) ||
    supplementalKey(e.source.en.assetId) || supplementalKey(e.source.es.assetId));
  const terms = binding.sourceGlossary.terms.filter(t => supplementalKey(t.dictionaryEntryId));
  const controls = binding.controls.filter(c => supplementalKey(c.dictionaryEntryId));
  for (const rows of [extras, terms, controls]) {
    assert.equal(rows.length, expected ? 1 : 0, 'Additional glossary placement mismatch');
  }
  if (expected) {
    const [id, button, sha] = expected;
    const entry = extras[0], term = terms[0], control = controls[0];
    assert(entry && term && control && entry.id === id && term.dictionaryEntryId === id && control.dictionaryEntryId === id);
    assert(term.sourceButtonCharacterId === button && control.sourceButtonCharacterId === button);
    const exact = [packet.entry.key, packet.source.sha256, binding.dataSha256, term, control, entry];
    assert.equal(createHash('sha256').update(JSON.stringify(exact)).digest('hex'), sha, 'Additional bilingual content mismatch');
  }
  function hasBoundSource(entry: CanvasEntry): entry is PageOnlyLessonGlossaryEntry {
    const en = entry.source.en.assetId, es = entry.source.es.assetId;
    return (en === 'G678L1KTE01.xml' && es === 'G678L1KTS01.xml') ||
      (en === 'ELKTEG4.xml' && es === 'ELKTSG4.xml') ||
      (expected !== undefined && expected[0] === entry.id && en === entry.id && es === entry.id);
  }
  const entries = descriptorEntries.map(entry => {
    assert(hasBoundSource(entry), 'Unexpected bilingual glossary assets');
    return entry;
  });
  const sourceHtmlLinks=hfrSourceHtmlGlossaryLinks(packet.entry.key,packet.source.sha256);
  return {sourceGlossary:binding.sourceGlossary,descriptorEntries:entries,...(sourceHtmlLinks?{sourceHtmlLinks}:{})};
}
