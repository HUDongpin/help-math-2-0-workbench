// The same learner-facing course names as the bilingual classroom. Keep the
// source XML and the original fallback labels available to evidence checks.
const translations: Readonly<Record<string, string>> = {
  'Place Value': 'Valor posicional', 'Addition and Subtraction': 'Suma y resta', 'Addition & Subtraction': 'Suma y resta',
  Multiplication: 'Multiplicación', Division: 'División', Fractions: 'Fracciones', 'Decimals & Money': 'Decimales y dinero',
  Measurement: 'Medición', 'Fractions & Decimals': 'Fracciones y decimales', 'Negative Numbers': 'Números negativos',
  Factoring: 'Factorización', 'Mathematical Expressions': 'Expresiones matemáticas', Equations: 'Ecuaciones',
  'Perimeter & Area': 'Perímetro y área', 'Coordinate Grid': 'Cuadrícula de coordenadas', Geometry: 'Geometría',
  'Working with Decimals and Percents': 'Trabajar con decimales y porcentajes', Percents: 'Porcentajes',
  'Exponents & Prime Factorizations': 'Exponentes y factorización prima', 'Number Lines': 'Rectas numéricas',
  'Numbers on the Number Line': 'Los números en la recta numérica',
  'Add & Subtract Negative Numbers': 'Suma y resta de números negativos', 'Division Skills': 'Destrezas de división',
  'Add, Subtract, Multiply & Divide Decimals': 'Suma, resta, multiplicación y división de decimales',
  'Add & Subtract Fractions': 'Suma y resta de fracciones',
  Introduction: 'Introducción', 'Inténtalo!': '¡Inténtalo!',
};

export function spanishLessonTitle(english: string): string | undefined {
  return Object.hasOwn(translations, english) ? translations[english] : undefined;
}
