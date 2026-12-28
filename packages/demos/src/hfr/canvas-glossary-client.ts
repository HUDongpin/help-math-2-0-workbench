import type {CanvasGlossaryRecord} from './canvas-glossary-catalog';
import type {HfrVocabularyDecision} from './hfr-native-text';

type Lesson = Readonly<{
  glossary: Readonly<Record<string, CanvasGlossaryRecord>>;
  vocabulary: Readonly<Record<string, HfrVocabularyDecision>>;
  quiz: Readonly<Record<string, string>>;
}>;
type PageIndex = {readonly [K in keyof Lesson]: readonly number[]};
type Chapter = readonly [pages: PageIndex, load: () => Promise<Lesson>];

/** These are static definitions only. Runtime state, media and drawing data
 * stay with the existing per-session player and private routes. */
export function createCanvasGlossaryClient(lessons: Readonly<Record<string, Chapter>>) {
  const loaded = new Map<string, Lesson>();
  const loading = new Map<string, Promise<void>>();

  function owner(key: string, table?: keyof Lesson) {
    if (!/^shared-[a-z]{3}\d{3}-l\d{2}-p\d{3}$/u.test(key)) return;
    const lesson = key.slice(0, -5);
    const pages = lessons[lesson]?.[0];
    if (!pages) return;
    const n = Number(key.slice(-3));
    if (table ? pages[table].includes(n) :
      pages.glossary.includes(n) || pages.vocabulary.includes(n) || pages.quiz.includes(n)) return lesson;
  }

  function prepareCanvasGlossary(key: string) {
    const lesson = owner(key);
    if (!lesson || loaded.has(lesson)) return;
    const pending = loading.get(lesson);
    if (pending) return pending;
    const [pages, load] = lessons[lesson];
    const request = load().then(records => {
      for (const kind of ['glossary', 'vocabulary', 'quiz'] as const) {
        if (!records[kind] || Object.keys(records[kind]).length !== pages[kind].length ||
          pages[kind].some(n => {
            const id = lesson + '-p' + String(n).padStart(3, '0');
            if (!Object.hasOwn(records[kind], id)) return true;
            if (kind === 'quiz') return typeof records.quiz[id] !== 'string' || !records.quiz[id].trim();
            if (kind === 'vocabulary') return records.vocabulary[id]?.animationId !== id;
            const row = records.glossary[id];
            return row?.binding.animationId !== id || row.metadata.key !== id ||
              row.binding.sourceSwfSha256 !== row.metadata.sourceSha256 ||
              (id === 'shared-geo001-l02-p027' && row.family !== 'GEO_L02_P027');
          })) throw new Error('HFR_CANVAS_GLOSSARY_CHUNK_MISMATCH:' + lesson);
      }
      loaded.set(lesson, records);
    }).finally(() => loading.delete(lesson));
    loading.set(lesson, request);
    return request;
  }

  function tableFor<K extends keyof Lesson>(key: string, kind: K): Lesson[K] | undefined {
    const lesson = owner(key, kind);
    if (!lesson) return;
    const table = loaded.get(lesson)?.[kind];
    // An unloaded entry must not silently disable a control or quiz hold.
    if (!table) throw new Error('HFR_CANVAS_GLOSSARY_NOT_READY:' + key);
    return table;
  }

  function canvasGlossaryRecord(key: string, family?: string) {
    const row = tableFor(key, 'glossary')?.[key];
    return !family || row?.family === family ? row : undefined;
  }

  return {
    prepareCanvasGlossary, canvasGlossaryRecord,
    vocabularyBinding: (id: string) => tableFor(id, 'vocabulary')?.[id],
    quizSectionScripts: (id: string) => tableFor(id, 'quiz')?.[id],
  };
}
