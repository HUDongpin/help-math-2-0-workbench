import type {TeacherClass} from './teacher-class-sample';
import {masteryLevel, percent} from './teacher-class-summary';

/** A cell that starts like a formula must open as text in a spreadsheet. */
function cell(value: string | number) {
  const text = String(value);
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
}

export const toCsv = (rows: readonly (readonly (string | number)[])[]) =>
  `\uFEFF${rows.map((row) => row.map(cell).join(',')).join('\r\n')}\r\n`;

/** How many students are at each level in each skill. */
export function levelCounts(results: NonNullable<TeacherClass['results']>) {
  return results.skills.en.map((_, skill) => {
    const counts = {starting: 0, developing: 0, strong: 0};
    for (const {values} of results.students) counts[masteryLevel(values[skill])] += 1;
    return counts;
  });
}

/** One row for each student. English-learner status stays out of the file. */
export function classReportRows(current: TeacherClass, locale: 'en' | 'es') {
  if (!current.results) return [];
  const {skills, students} = current.results;
  return [
    [locale === 'es' ? 'Estudiante' : 'Student', ...skills[locale]],
    ...students.map(({name, values}) => [name, ...values.map(percent)]),
  ];
}
