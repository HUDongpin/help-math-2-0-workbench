import type {PageOnlyLessonGlossaryEntry} from '@/lib/whole-lesson-player-descriptor';

type Locale = 'en' | 'es';

/** The learner copy of a definition. Archived source text stays untouched. */
export function keyTermDefinition(
  entry: PageOnlyLessonGlossaryEntry,
  locale: Locale,
): string {
  const text = entry.definitions[locale].trim();
  // The English source asks for the mean; its Spanish twin says "mediana".
  // The Grade 4 glossary browser makes the same correction.
  return entry.id === 'question' && locale === 'es'
    ? text.replace('la mediana de este conjunto', 'la media de este conjunto')
    : text;
}

/** Terms with a usable definition, in alphabetical order for the language. */
export function lessonKeyTerms(
  glossary: readonly PageOnlyLessonGlossaryEntry[],
  locale: Locale,
) {
  return glossary
    // The source gives English "Time" the definition of "term". Leave it out
    // of the list until a reviewed definition exists.
    .filter((entry) => !(locale === 'en' && entry.id === 'time' &&
      entry.definitions.en.includes('is called a term')))
    .map((entry) => ({
      id: entry.id,
      term: entry.labels[locale],
      definition: keyTermDefinition(entry, locale),
    }))
    .sort((a, b) => a.term.localeCompare(b.term, locale));
}

/** One entry per word: a word taught on several pages opens its first page. */
export function firstPagePerWord<Page extends {
  readonly labels: Readonly<Record<Locale, {readonly text: string}>>;
}>(pages: readonly Page[], locale: Locale): Page[] {
  const seen = new Set<string>();
  return pages.filter((page) => {
    const word = page.labels[locale].text;
    return !seen.has(word) && Boolean(seen.add(word));
  });
}
