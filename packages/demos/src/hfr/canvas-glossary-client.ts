import type {CanvasGlossaryRecord} from './canvas-glossary-catalog';

type Lesson = Readonly<Record<string, CanvasGlossaryRecord>>;
type Chapter = readonly [pages: readonly number[], load: () => Promise<Lesson>];

/** Only static button definitions live here. Runtime objects, recordings and
 * drawing data stay in the existing, per-session player and private routes. */
export function createCanvasGlossaryClient(lessons: Readonly<Record<string, Chapter>>) {
  const loaded = new Map<string, Lesson>();
  const loading = new Map<string, Promise<void>>();

  function owner(key: string) {
    if (!/^shared-[a-z]{3}\d{3}-l\d{2}-p\d{3}$/u.test(key)) return;
    const lesson = key.slice(0, -5);
    if (lessons[lesson]?.[0].includes(Number(key.slice(-3)))) return lesson;
  }

  function prepareCanvasGlossary(key: string) {
    const lesson = owner(key);
    if (!lesson || loaded.has(lesson)) return;
    const pending = loading.get(lesson);
    if (pending) return pending;
    const [pages, load] = lessons[lesson];
    const request = load().then(records => {
      if (Object.keys(records).length !== pages.length || pages.some(n => {
        const id = `${lesson}-p${String(n).padStart(3, '0')}`;
        const row = records[id];
        return row?.binding.animationId !== id || row.metadata.key !== id ||
          row.binding.sourceSwfSha256 !== row.metadata.sourceSha256 ||
          (id === 'shared-geo001-l02-p027' && row.family !== 'GEO_L02_P027');
      })) throw new Error('HFR_CANVAS_GLOSSARY_CHUNK_MISMATCH:' + lesson);
      loaded.set(lesson, records);
    }).finally(() => loading.delete(lesson));
    loading.set(lesson, request);
    return request;
  }

  function canvasGlossaryRecord(key: string, family?: string) {
    const lesson = owner(key);
    if (!lesson) return;
    const row = loaded.get(lesson)?.[key];
    // A missing chunk must not turn a reviewed control into an unguarded one.
    if (!row) throw new Error('HFR_CANVAS_GLOSSARY_NOT_READY:' + key);
    return !family || row.family === family ? row : undefined;
  }
  return {canvasGlossaryRecord, prepareCanvasGlossary};
}
