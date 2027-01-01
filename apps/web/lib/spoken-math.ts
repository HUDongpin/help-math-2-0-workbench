/** Spells out the signs and units that read-aloud voices skip or misread. */
export function spokenMath(text: string, spanish: boolean): string {
  const say = (en: string, es: string) => spanish ? es : en;
  const powers: Record<string, string> = {'²': '2', '³': '3', '⁴': '4', '⁵': '5'};
  return text
    .replace(/(^|[\s(])[−-](?=\d)/gu, `$1${say('negative ', 'menos ')}`)
    .replace(/(^|[\s(])\+(?=\d)/gu, `$1${say('positive ', 'más ')}`)
    .replace(/ cm³/gu, say(' cubic centimeters', ' centímetros cúbicos'))
    .replace(/ m²/gu, say(' square meters', ' metros cuadrados'))
    .replace(/(\d+)([²³⁴⁵])/gu, (_, base: string, power: string) =>
      `${base} ${say('to the power of', 'elevado a la')} ${powers[power]}`)
    .replace(/ °C/gu, say(' degrees Celsius', ' grados Celsius'))
    .replace(/(\d)°/gu, `$1 ${say('degrees', 'grados')}`)
    .replace(/(\d) cm\b/gu, `$1 ${say('centimeters', 'centímetros')}`)
    .replace(/(\d) m\b/gu, `$1 ${say('meters', 'metros')}`)
    .replace(/(\d)%/gu, `$1 ${say('percent', 'por ciento')}`)
    .replace(/(\d)x\b/gu, `$1 x`)
    .replace(/\?\/(\d+)/gu, say('blank over $1', 'espacio en blanco sobre $1'))
    .replace(/(\d+)\/(\d+)/gu, say('$1 over $2', '$1 sobre $2'))
    .replace(/\(\?, /gu, say('blank, ', 'espacio en blanco, '))
    .replace(/× \?/gu, `× ${say('what number?', '¿qué número?')}`)
    .replace(/ × /gu, say(' times ', ' por '))
    .replace(/ ÷ /gu, say(' divided by ', ' entre '))
    .replace(/ \+ /gu, say(' plus ', ' más '))
    .replace(/ − /gu, say(' minus ', ' menos '))
    .replace(/ = /gu, say(' equals ', ' es igual a '));
}
