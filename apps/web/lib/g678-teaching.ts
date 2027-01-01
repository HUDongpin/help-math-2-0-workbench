// Reviewed selections for the January 1 curriculum. Keys retain the original
// module lesson numbers. A supplement is independent of a full lesson route.
export const skillPractice = {
  'shared-nms002-l03': {
    es: 'Suma y resta de fracciones', codes: ['6.NS.B.4'],
    focus: ['Find the least common multiple of 8 and 12.', 'Halla el mínimo común múltiplo de 8 y 12.'],
  },
  'shared-nms002-l04': {
    es: 'Multiplicación de fracciones', codes: ['6.NS.A.1'],
    focus: ['Divide juice into glasses and check by multiplying.', 'Reparte el jugo en vasos y comprueba multiplicando.'],
  },
  'shared-geo001-l02': {
    es: 'Polígonos', codes: ['6.EE.B.7'],
    focus: ['Solve an equation for the missing angle.', 'Usa una ecuación para hallar el ángulo que falta.'],
  },
  'shared-geo001-l03': {
    es: 'Triángulos', codes: ['8.G.A.5'],
    focus: ['Explain why the angles always add up to 180°.', 'Explica por qué los ángulos siempre suman 180°.'],
  },
  'shared-geo001-l08': {
    es: 'Simetría', codes: ['8.G.A.1a', '8.G.A.1b'],
    focus: ['Measure lengths and angles after a flip and a turn.', 'Mide longitudes y ángulos tras una reflexión y un giro.'],
  },
} as const;

export type SkillPracticeKey = keyof typeof skillPractice;

export function isSkillPracticeKey(key: string): key is SkillPracticeKey {
  return Object.hasOwn(skillPractice, key);
}

interface TeachingSelection {
  readonly note: readonly [english: string, spanish: string];
  readonly tasks?: Readonly<Record<string, string>>;
  readonly relatedSections?: Readonly<Record<string, string>>;
}

// Retain the v2 evidence and scores. Only the listed task locators change.
export const teachingSelections: Readonly<Record<string, TeachingSelection>> = {
  'shared-nms002-l01': {
    note: ['Use signed division in Grade 7. Ask how to find the change from −4 to 3. Review opposites in Grade 6.',
      'Practica la división con signos en 7.º. Pregunta cómo hallar el cambio de −4 a 3. Repasa los opuestos en 6.º.'],
  },
  'shared-nms002-l06': {
    note: ['Practice decimal operations in Grade 6. Save discounts, tax and simple interest for Grade 7.',
      'Practica las operaciones con decimales en 6.º. Reserva los descuentos, los impuestos y el interés simple para 7.º.'],
  },
  'shared-nms002-l07': {
    tasks: {'6.RP.A.1': 'Q1-6,13-15'},
    note: ['Find unit prices and percentages in Grade 6. Use map scales in Grade 7.',
      'Calcula precios unitarios y porcentajes en 6.º. Usa escalas de mapas en 7.º.'],
  },
  'shared-nms002-l08': {
    note: ['Rewrite large and small numbers in Grade 8. Then ask how many times larger one is. Review substitution in Grade 6.',
      'Expresa números grandes y pequeños en 8.º y pregunta cuántas veces mayor es uno que otro. Repasa la sustitución en 6.º.'],
  },
  'shared-alg001-l01': {
    note: ['Find the mean and median in Grade 6. In Grade 8, describe association in a scatter plot and discuss why it cannot prove causation.',
      'Calcula la media y la mediana en 6.º. En 8.º, describe la asociación en un diagrama de dispersión y explica por qué no demuestra causalidad.'],
  },
  'shared-alg001-l03': {
    note: ['Connect tables and equations in Grade 6. In Grade 8, ask students to finish solving the balance equations.',
      'Relaciona tablas y ecuaciones en 6.º. En 8.º, pide que resuelvan por completo las ecuaciones de la balanza.'],
  },
  'shared-alg001-l04': {
    tasks: {'6.RP.A.3': 'Q17-18,22', '6.RP.A.3b': 'P033,041 Q19-21,23-24'},
    note: ['In Grade 6, distinguish equivalent ratios from unit rates. Test whether a relation is a function in Grade 8.',
      'En 6.º, distingue las razones equivalentes de las tasas unitarias. En 8.º, comprueba si una relación es una función.'],
  },
  'shared-alg001-l05': {
    note: ['Combine linear terms in Grade 7 and explain what the coefficients mean. Review how to identify terms in Grade 6.',
      'Combina términos semejantes de expresiones lineales en 7.º y explica qué significan los coeficientes. Repasa cómo identificar términos en 6.º.'],
  },
  'shared-alg001-l06': {
    note: ['Check for a unique output and describe trends in Grade 8. Practice substitution in Grade 6.',
      'Comprueba si cada entrada tiene una sola salida y describe tendencias en 8.º. Practica la sustitución en 6.º.'],
  },
  'shared-alg001-l09': {
    note: ['Test for a constant ratio in Grade 7. Read and simplify ratios in Grade 6.',
      'Comprueba si la razón es constante en 7.º. Lee y simplifica razones en 6.º.'],
  },
  'shared-alg001-l10': {
    note: ['Apply integer exponent rules in Grade 8. Evaluate powers with positive exponents in Grade 6.',
      'Aplica las leyes de los exponentes enteros en 8.º. Calcula potencias con exponentes positivos en 6.º.'],
  },
  'shared-alg001-l11': {
    relatedSections: {'6.EE.B.8': 'P015 Q2,19-20'},
    note: ['Solve and graph two-step inequalities in Grade 7. Use strict inequalities in Grade 6.',
      'Resuelve y grafica desigualdades de dos pasos en 7.º. Usa desigualdades estrictas en 6.º.'],
  },
  'shared-alg001-l12': {
    relatedSections: {'6.G.A.3': 'Q16-18'},
    note: ['Compare linear and nonlinear graphs in Grade 8. Locate points and find missing vertices in Grade 6.',
      'Compara gráficas lineales y no lineales en 8.º. Ubica puntos y halla los vértices que faltan en 6.º.'],
  },
  'shared-geo001-l07': {
    note: ['Find volumes of cylinders, cones and spheres in Grade 8. Review right prisms in Grade 7.',
      'Calcula volúmenes de cilindros, conos y esferas en 8.º. Repasa los prismas rectos en 7.º.'],
  },
  'shared-dat001-l01': {
    note: ['Evaluate sample representativeness in Grade 7. Review histograms in Grade 6.',
      'Evalúa si la muestra representa a la población en 7.º. Repasa los histogramas en 6.º.'],
  },
  'shared-dat001-l02': {
    note: ['Describe one distribution in Grade 6. Examine paired measurements in Grade 8.',
      'Describe una distribución en 6.º. Analiza pares de mediciones en 8.º.'],
  },
  'shared-dat001-l04': {
    note: ['Identify the population a sample represents in Grade 7. Use Q17 to interpret an association in Grade 8.',
      'Identifica a qué población representa una muestra en 7.º. Usa la pregunta 17 para interpretar una asociación en 8.º.'],
  },
};
