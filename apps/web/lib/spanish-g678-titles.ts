import type {PageOnlyLessonPlayerDescriptor, SourceBoundLabel} from './whole-lesson-player-descriptor';

type Labels = Readonly<Record<'en' | 'es', SourceBoundLabel>>;

// The course file has no Spanish wording for these lesson names.
const lessons: Readonly<Record<string, string>> = {
  'Positive & Negative Numbers': 'Números positivos y negativos',
  'Fractions, Decimals, Percents and Concepts': 'Conceptos de fracciones, decimales y porcentajes',
  'Add and Subtract Fractions': 'Suma y resta de fracciones',
  'Multiply Fractions': 'Multiplicación de fracciones',
  'Divide Fractions': 'División de fracciones',
  'Working with Decimals and Percents': 'Decimales y porcentajes',
  'Ratios & Proportions': 'Razones y proporciones',
  'Using Exponents & Scientific Notation': 'Exponentes y notación científica',
  'Properties of Operations': 'Propiedades de las operaciones',
  'Estimation and Rounding': 'Estimación y redondeo',
  'Working with Rational Numbers': 'Números racionales',
  'Working with Irrational Numbers': 'Números irracionales',
  'Lines and Angles': 'Rectas y ángulos',
  Polygons: 'Polígonos', Triangles: 'Triángulos', 'Solid Figures': 'Cuerpos geométricos',
  'Perimeter and Area': 'Perímetro y área', Circles: 'Círculos', 'Volume and Surface Area': 'Volumen y área total',
  Symmetry: 'Simetría', 'Similar and Congruent Figures': 'Figuras semejantes y congruentes',
  'Coordinate Geometry': 'Geometría de coordenadas', Transformations: 'Transformaciones',
  'Pythagorean Theorem': 'Teorema de Pitágoras', 'Interpreting Graphs': 'Interpretación de gráficas',
  Variables: 'Variables', 'Patterns and Equations': 'Patrones y ecuaciones', Relationships: 'Relaciones',
  'Combining Like Terms': 'Combinación de términos semejantes', 'Understanding Functions': 'Funciones',
  'Linear and Nonlinear Functions': 'Funciones lineales y no lineales',
  'Graphing Linear Functions': 'Gráficas de funciones lineales',
  'Proportional and Non-Proportional Relationships': 'Relaciones proporcionales y no proporcionales',
  'Algebraic Expressions Involving Powers': 'Expresiones algebraicas con potencias', Inequalities: 'Desigualdades',
  'Graphing in the Coordinate Plane': 'Gráficas en el plano de coordenadas',
  'Data Collection and Organization': 'Recopilación y organización de datos', 'Representing Data': 'Representación de datos',
  'Central Tendency': 'Tendencia central', 'Interpret Data': 'Interpretación de datos', Probability: 'Probabilidad',
  'Estimate the Probability of Future Events and Design Probability Experiments': 'Estimación de probabilidades y diseño de experimentos',
  'Evaluate Predictions and Conclusions Based on Data Analysis': 'Evaluación de predicciones y conclusiones a partir de datos',
  'Experimental Results Vs. Mathematical Probability': 'Resultados experimentales y probabilidad matemática',
};

const words: Readonly<Record<string, string>> = {
  Introduction: 'Introducción', 'Try It': '¡Inténtalo!', 'Real World Activity': 'Actividad del mundo real',
  'Game or Scenario': 'Juego o escenario', 'Test Taking Skills!': 'Práctica para pruebas', 'Final Quiz': 'Examen final',
};
const numbered: Readonly<Record<string, string>> = {Page: 'Página', Question: 'Pregunta', Game: 'Juego'};

/** Page titles whose Spanish names another idea, has a misprint or is missing. The key is English = printed Spanish. */
const corrected: Readonly<Record<string, string>> = {
  'Adding Positive and Negative Integers on a Number Line = Suma y resta de enteros en una recta numérica': 'Suma de enteros positivos y negativos en una recta numérica',
  '4 Step Plan = Plan de 4 Pasos': 'Plan de 4 pasos',
  'Equivalent Decimal = Decimal eqivalente': 'Decimal equivalente',
  'Decimal Practice = Práctica de Decimal': 'Práctica de decimales',
  'Prime Factorization = Factorización': 'Factorización prima',
  'Prime Factorization Practice = Práctica de factorización': 'Práctica de factorización prima',
  'Prime Factorization Using Exponents = Factorización usando exponentes': 'Factorización prima usando exponentes',
  'Add and Subtract Unlike Fractions: Find the Least Common Denominator = Añada y Reste a Diferencia de Fracciones: Encuentre la Menor parte de Denominador Común': 'Suma y resta de fracciones desiguales: hallar el mínimo común denominador',
  'Mixed Number Practice = Práctica de Números Compuestos': 'Práctica de números mixtos',
  'Multiply Mixed Numbers Practice = Práctica de complemento': 'Práctica de multiplicación de números mixtos',
  'Multiply Fractions, Step 1 = Paso 1': 'Multiplicación de fracciones: paso 1',
  'Multiply Fractions, Step 2 = Paso 2': 'Multiplicación de fracciones: paso 2',
  'Multiply Fractions, Step 3 = Paso 3': 'Multiplicación de fracciones: paso 3',
  'Reciprocal = Inverso': 'Recíproco', 'Reciprocal Practice = Práctica Recíproca': 'Práctica de recíprocos',
  'Cancel Out = Eliminar': 'Cancelar', 'Divide Fractions = Divida Fracciones': 'División de fracciones',
  'Rate = Índice': 'Tasa', 'Rate = Índice/ tasa': 'Tasa', 'Rate Practice = Práctica de índice/tasa': 'Práctica de tasas',
  'Rate Practice = Práctica de índice/ tasa': 'Práctica de tasas', 'Unit Rate = Índice unitario': 'Tasa unitaria',
  'Proportion Fraction Practice = Práctica de proporción': 'Práctica de proporciones',
  'Multiplicative Inverse, Reciprocal = Inverso multiplicativo, Inverso': 'Inverso multiplicativo, recíproco',
  'Multiplicative Inverse/Reciprocal Practice = Práctica de inverso multiplicativo, inverso': 'Práctica de inverso multiplicativo o recíproco',
  'Reciprocal of Positive Exponents = Inverso de exponentes positivos': 'Recíproco de potencias con exponente positivo',
  'Using Substitution to Evaluate Expressions with Powers = Uso de substitución para evaluar expresiones con potencias': 'Uso de la sustitución para evaluar expresiones con potencias',
  'Commutative Property = Propiedad commutativa': 'Propiedad conmutativa',
  'Defining and Identifying the Commutative Property = Definición e identificación de la propiedad commutativa': 'Definición e identificación de la propiedad conmutativa',
  'Identifying the Commutative and Associative Property: Practice = Práctica de identificación de las propiedades commutativa y asociativa': 'Práctica de identificación de las propiedades conmutativa y asociativa',
  'Estimate = Tendencia': 'Estimación', 'Estimation Problem Solving Practice = Práctica de Estimacione Solución de problemas': 'Práctica de resolución de problemas con estimación',
  'Making Estimations = Elaboración dde estimaciones': 'Cómo hacer estimaciones',
  'Writing Equivalent Rational Numbers: Fractions as Decimals = Escritura de números racionales equivalentes: los fracciones como decimales': 'Escritura de números racionales equivalentes: fracciones como decimales',
  'Ordering and Comparing Rational Numbers Practice = Práctica de ordenación y comparación de Comparación de números racionales': 'Práctica de ordenación y comparación de números racionales',
  'Repeating Decimals = Decimales finitos': 'Decimales periódicos',
  'Non-terminating Decimals = Decimales periódicos': 'Decimales no finitos',
  'Non-terminating Numbers Practice = Práctica de decimals periódicos': 'Práctica de decimales no finitos',
  'Working with Irrational Numbers Practice = Práctica de trabajando con números irracionales': 'Práctica con números irracionales',
  'Polygon = Poligono': 'Polígono', 'Triangle = Triangulo': 'Triángulo', 'Corresponding Angles = Angulos correspondientes': 'Ángulos correspondientes',
  'Acute Triangle = Triángulo agudo': 'Triángulo acutángulo', 'Obtuse Triangle = Triángulo obtuso': 'Triángulo obtusángulo',
  'Net = Plantillas': 'Red', 'Nets = Plantillas': 'Redes', 'Solid Figure = Cuerpos geométricos': 'Cuerpo geométrico',
  'Dimensions of a Solid Figure = Dimensiones de una figura geométrica': 'Dimensiones de un cuerpo geométrico',
  'Surface Area = Superficie': 'Área total', 'Lateral Surface Area = Superficie lateral': 'Área lateral',
  'Slant height = Altura sesgada': 'Altura inclinada', 'Line of Symmetry = Recta de simetría': 'Eje de simetría', 'Lines of Symmetry = Líneas de simetría': 'Ejes de simetría',
  'Surface Area of Prisms = Área de los prismas': 'Área total de los prismas', 'Surface Area of Cylinders = Área de los cilindros': 'Área total de los cilindros',
  'Surface Area of Cones = Área de los conos': 'Área total de los conos', 'Surface Area of Spheres = Área de las esferas': 'Área total de las esferas',
  'Symmetry All Around = Simetría por todo lado': 'Simetría por todos lados', 'Tessellation = Repetición': 'Teselación',
  'Pythagorean Triples = Terna pitagórica': 'Ternas pitagóricas',
  'Greatest Number in Data Set = Mayor número en un conjunto de datos': 'El número mayor de un conjunto de datos',
  'Range = Dominio': 'Rango', 'Range Practice = Práctica de dominio': 'Práctica de rango', 'Data, Range = Información, Dominio': 'Datos, rango',
  'Range = Ámbito': 'Rango', 'Identifying Domain and Range = Identificación de dominio y ámbito': 'Identificación del dominio y el rango',
  'Mean Practice = Práctica de promedio': 'Práctica de media',
  'Term rollover = Dar vuelta a un término': 'Identificar un término', 'Equation drag and drop = Desplazamiento de ecuaciones en la pantalla': 'Arrastrar y formar ecuaciones',
  'Term multiple choice = Términos de escogencia múltiple': 'Términos: opción múltiple',
  'Solving equations using pictorial models and using symbols to record the actions = Solución de ecuaciónes usando modelos gráficos y símbolos para grabar las acciones': 'Solución de ecuaciones con modelos gráficos y símbolos',
  'Determining any term in an arithmetic sequence MC Maria = Determinación de cualquier término en una secuencia aritmética MC María': 'Determinación de cualquier término en una secuencia aritmética',
  'Formula = Fómula': 'Fórmula', 'Ratio, Rate, Per = Razón, índice, por': 'Razón, tasa, por',
  'Relationship, Relation, Ordered Pair, Function = Relación, par ordenado, función': 'Relación entre cantidades, relación, par ordenado, función',
  'Solving rate problems using proportional reasoning = Solución de problemas de razón usando proporciones': 'Solución de problemas de tasa usando proporciones',
  'Combining Like Terms = Combinación de terminos semejantes': 'Combinación de términos semejantes',
  'y-Intercept = Intersección y': 'Intersección con el eje y',
  'Using Functions to Model Unit Conversion = Utilización de funciones para modelar unidades de conversión': 'Uso de funciones para modelar la conversión de unidades',
  'Using a Graph to Interpret Slope as a Rate of Change in a Problem Situation = Utilización de gráficos para interpretar la pendiente como el índice de cambio en problemas': 'Uso de una gráfica para interpretar la pendiente como tasa de cambio',
  'Using Graphs to Interpret Slope as a Rate of Change in Problem Situations = Utilización de gráficos para interpretar la pendiente como el índice de cambio en problemas': 'Uso de gráficas para interpretar la pendiente como tasa de cambio',
  'Identifying y-Intercept of a Linear Function (from both graph and equation) = Identificación de la intersección y de una función lineal': 'Identificación de la intersección con el eje y de una función lineal',
  'Slope-intercept form = Modelo de pendiente e intersección': 'Forma pendiente-intersección',
  'Identifying Slopes from Equations written in slope-intercept form = Identificación de pendientes a partir de ecuaciones expresadas con el modelo de pendiente e intersección': 'Identificación de pendientes a partir de ecuaciones en forma pendiente-intersección',
  'Identifying y-Intercepts from Graph = Identificación de la intersección a partir de un gráfico': 'Identificación de la intersección con el eje y en una gráfica',
  'Identifying y-Intercepts from Equation written in slope-intercept form = Identificación de la intersección a partir de una ecuación escrita con el modelo pendiente-intersección': 'Identificación de la intersección con el eje y en una ecuación en forma pendiente-intersección',
  'Powers and Exponents Practice = Práctica de exponents y potencias': 'Práctica de potencias y exponentes',
  'Inequality = Desigualdades': 'Desigualdad', 'Reverse = Reverso': 'Invertir',
  'Multiplying and Dividing with Positive Numbers = Solución de desigualdades: multiplicación y division con números positivos': 'Solución de desigualdades: multiplicación y división con números positivos',
  '1-Step Inequality Practice = Paso 1 Práctica de desigualdades': 'Práctica de desigualdades de 1 paso',
  '2-Step Inequalities = Paso 2 Desigualdades': 'Desigualdades de 2 pasos',
  'Convenience Sample = Muestra conveniente': 'Muestra por conveniencia', 'Tally Table = Tabla de tabulación': 'Tabla de conteo',
  'Survey Question, Population = Cuestionario de encuesta, población': 'Pregunta de encuesta, población',
  'Data Collection Match = Term translation missing': 'Parejas de recopilación de datos',
  'Line Plot = Representación lineal': 'Diagrama de puntos', 'Line Plot Practice = Práctica de representación lineal': 'Práctica de diagramas de puntos',
  'Double-Bar Graph = Gráfico de barra doble': 'Gráfica de barras dobles', 'Double Bar Graph Practice = Práctica con gráfico de barra doble': 'Práctica con gráficas de barras dobles',
  'Double Line Graph = Gráfico de línea doble': 'Gráfica de líneas dobles', 'Graph Match = Asocie de gráficos': 'Juego de parejas de gráficas',
  'Line of Best Fit = Línea idónea': 'Línea de mejor ajuste', 'Minimum and Maximum = Mínimo Máximo': 'Mínimo y máximo', 'Valid = Valido': 'Válido',
  'Box-and-Whisker Plot = Diagrama de caja y bigote': 'Diagrama de caja y bigotes',
  'Sample Space = Espacio de resultados': 'Espacio muestral', 'Sample Space Practice = Práctica de espacio de resultados': 'Práctica de espacio muestral',
  'Probability = Experimento de porbabilidad': 'Probabilidad',
  'Not Mutually Exclusive Events = Eventos mutuamente incluyentes': 'Eventos no mutuamente excluyentes',
  'Exclusive/Non-Exclusive Events Practice = Incluyentes / Práctica de eventos mutuamente excluyentes': 'Práctica de eventos mutuamente excluyentes y no excluyentes',
  'Mutually Exclusive Events = Eventos mutuamente incluyentes': 'Eventos mutuamente excluyentes',
  'Non-Mutually Exclusive Events = Eventos mutuamente incluyentes': 'Eventos no mutuamente excluyentes',
  'Non -Mutually Exclusive Events Probability = Probabilidad de eventos mutuamente incluyentes': 'Probabilidad de eventos no mutuamente excluyentes',
  'Non-Mutually Exclusive Events Practice = Símbolos de eventos: Intersección': 'Práctica de eventos no mutuamente excluyentes',
  'Event Symbols = Experimentos de probabilidad': 'Símbolos de eventos', 'Events Intersection = Evaluación de predicciones': 'Intersección de eventos',
  'Experimental versus Theoretical Probability = Principio fundamental de conteo': 'Probabilidad experimental y teórica',
  'Evaluating Predictions = Diagrama de árbol': 'Evaluación de predicciones',
};

const tidy = (text: string) => text.replace(/\s+/gu, ' ').replace(/\( /gu, '(').trim();

export function spanishG678Title(english: string, printed: string): string {
  const en = tidy(english), es = tidy(printed);
  const count = /^(Page|Question|Game) (\d+)$/u.exec(en);
  return words[en] ?? (count ? `${numbered[count[1]]} ${count[2]}` : corrected[`${en} = ${es}`] ??
    (es === en ? lessons[en] ?? es : es));
}

const withSpanish = <T extends {readonly labels: Labels}>(item: T): T => {
  const {en, es} = item.labels, text = spanishG678Title(en.text, es.text);
  if (es.sourceStatus === 'reviewed-math-title' || (text === es.text && !es.usesEnglishFallback)) return item;
  return Object.freeze({...item, labels: Object.freeze({en, es: Object.freeze({
    text, sourceLanguage: 'es' as const, sourceStatus: 'translated-title' as const, usesEnglishFallback: false})})});
};

/** Presentation wording only: the course file and every page identity stay unchanged. */
export function withSpanishG678Titles(descriptor: PageOnlyLessonPlayerDescriptor): PageOnlyLessonPlayerDescriptor {
  return Object.freeze({
    ...descriptor,
    course: withSpanish(descriptor.course),
    sections: Object.freeze(descriptor.sections.map(withSpanish)),
    pages: Object.freeze(descriptor.pages.map(withSpanish)),
  });
}
