// Spoken forms for the five CCSS activities. Preserve the written fractions
// and vertex order, including non-reduced fractions and primed endpoints.
const fractions = {
  en: {2: 'half', 3: 'third', 4: 'fourth', 6: 'sixth', 8: 'eighth', 12: 'twelfth', 24: 'twenty-fourth'},
  es: {2: 'medio', 3: 'tercio', 4: 'cuarto', 6: 'sexto', 8: 'octavo', 12: 'doceavo', 24: 'veinticuatroavo'},
};

const numerators = {
  en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'],
  es: ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho'],
};

const spanishLetters = {A: 'a', B: 'be', C: 'ce', D: 'de', E: 'e', O: 'o'};

export function spokenMath(text, lang) {
  if (lang !== 'en' && lang !== 'es') throw new Error('Unsupported narration language: ' + lang);
  const es = lang === 'es';
  const fraction = (match, top, bottom, unit) => {
    const name = fractions[lang][bottom];
    const count = numerators[lang][top];
    if (!name || !count) throw new Error('Missing spoken fraction: ' + match);
    const amount = top === '1' ? name : !es && bottom === '2' ? 'halves' : name + 's';
    const measure = unit === 'L' ? (es ? ' de litro' : ' of a liter') :
      unit === 'm' ? (es ? ' de metro' : ' of a meter') : '';
    return count + ' ' + amount + measure;
  };
  function geometry(match, angle, points) {
    // Samantha reads "ay" as "eye". Space uppercase labels to spell them.
    const names = points.match(/[ABCDEO]′?/gu).map((point) =>
      (es ? spanishLetters[point[0]] : point[0]) + (point.endsWith('′') ? (es ? ' prima' : ' prime') : ''));
    return (angle ? (es ? 'ángulo ' : 'angle ') : '') + names.join(es ? ', ' : ' ');
  }

  let line = text;
  if (es) {
    line = line.replaceAll('unos 53.1°', 'aproximadamente 53.1°')
      .replaceAll('paralela a AB', 'paralela a la recta AB')
      .replaceAll('perpendicular a AB', 'perpendicular a la recta AB')
      .replaceAll('alrededor de O', 'alrededor del punto O')
      .replaceAll('corresponde a ∠', 'corresponde al ∠')
      .replaceAll('cuál a ∠', 'cuál al ∠')
      .replaceAll('de A.', 'del punto A.')
      .replaceAll('DE es paralela', 'La recta DE es paralela');
  } else {
    line = line.replaceAll('1/8 L glasses', 'glasses holding one eighth of a liter each')
      .replaceAll('a 7 cm edge and a 65° corner', 'an edge measuring 7 cm and a corner measuring 65°')
      .replaceAll('around O.', 'around point O.')
      .replace(/\b8s\b/gu, 'eights').replace(/\b12s\b/gu, 'twelves')
      .replace(/\bquotient\b/giu, 'quo-shent');
  }
  return line
    .replace(/\b4 1\/2\b/gu, es ? 'cuatro y medio' : 'four and a half')
    .replace(/\b(\d+)\/(\d+)\b(?:\s+([Lm])\b)?/gu, fraction)
    .replace(/(?<![\p{L}\d])(∠?)((?:[ABCDEO]′?){1,3})(?![\p{L}\d′])/gu, geometry)
    .replace(/\bx\b/gu, es ? 'equis' : 'ex')
    .replaceAll('53.1°', es ? 'cincuenta y tres punto uno grados' : 'fifty-three point one degrees')
    .replaceAll('°', es ? ' grados' : ' degrees')
    .replace(/\bcm\b/gu, es ? 'centímetros' : 'centimeters')
    .replaceAll('·', '. ')
    .replaceAll('×', es ? ' por ' : ' times ')
    .replaceAll('÷', es ? ' entre ' : ' divided by ')
    .replaceAll('−', es ? ' menos ' : ' minus ')
    .replaceAll('+', es ? ' más ' : ' plus ')
    .replaceAll('=', es ? ' es igual a ' : ' equals ')
    .replace(/\s+\./gu, '.')
    .replace(/\s+/gu, ' ').trim();
}
