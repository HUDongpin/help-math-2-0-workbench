import type {QuizPair} from './math-quiz-copy';

type Four = [string, string, string, string];
const same = (en: string, es: string, choices: Four): QuizPair => ({
  en: [en, ...choices], es: [es, ...choices],
});

const net: QuizPair = {
  en: ['Which solid does this net form?', 'Cone', 'Sphere', 'Cylinder', 'Pyramid'],
  es: ['¿Qué cuerpo se forma con este desarrollo plano?', 'Cono', 'Esfera', 'Cilindro', 'Pirámide'],
};

export const circles: Record<string, [dimension: 'd'|'r', value: string, unit: string]> = {
  'G6-7': ['r','4','ft'], 'G6-8': ['r','9','cm'], 'G6-9': ['r','7','mm'],
  'G6-10': ['d','22','in'], 'G6-11': ['d','16','cm'], 'G6-12': ['d','24','m'],
  'G6-13': ['d','24','m'], 'G6-14': ['d','56','in'], 'G6-15': ['d','74','mm'],
  'G6-16': ['r','6','ft'], 'G6-17': ['r','18','in'], 'G6-18': ['r','18','in'],
};
function circle(area: boolean, choices: Four): QuizPair {
  const en = area ? 'area' : 'circumference';
  const es = area ? 'el área' : 'la longitud de la circunferencia';
  return same('Estimate the ' + en + ' of this circle. Use 3.14 for π.',
    'Calcula aproximadamente ' + es + '. Usa 3.14 para π.', choices);
}

type Shape = 'cylinder'|'cone'|'sphere';
type Measure = 'volume'|'total'|'lateral';
const solids: Record<Shape, [string,string]> = {
  cylinder: ['cylinder','del cilindro'], cone: ['cone','del cono'], sphere: ['sphere','de la esfera'],
};
const measures: Record<Measure, [string,string]> = {
  volume: ['volume','el volumen'], total: ['total surface area','el área total'], lateral: ['lateral surface area','el área lateral'],
};
function solid(shape: Shape, measure: Measure, choices: Four, digits?: 1|2): QuizPair {
  const en = digits === 1 ? ' Round to the nearest tenth.' : digits === 2 ? ' Round to the nearest hundredth.' : '';
  const es = digits === 1 ? ' Redondea a la décima más cercana.' : digits === 2 ? ' Redondea a la centésima más cercana.' : '';
  return same('Estimate the ' + measures[measure][0] + ' of the ' + solids[shape][0] + '.\nUse 3.14 for π.' + en,
    'Calcula aproximadamente ' + measures[measure][1] + ' ' + solids[shape][1] + '.\nUsa 3.14 para π.' + es, choices);
}

function diagramChoice(en: string, es: string): QuizPair {
  return {
    en: [en, 'Figure A', 'Figure B', 'Figure C', 'Figure D'],
    es: [es, 'Figura A', 'Figura B', 'Figura C', 'Figura D'],
  };
}

const regularChoice=diagramChoice('Which figure is a regular polygon?', '¿Qué figura es un polígono regular?');

export const geometryItems: Readonly<Record<string, QuizPair>> = {
  'G1-13': {
    en: ['Two opposite rays share the marked endpoint.\nWhat kind of angle do they form?', 'Right', 'Acute', 'Obtuse', 'Straight'],
    es: ['Dos semirrectas opuestas comparten el origen señalado.\n¿Qué tipo de ángulo forman?', 'Recto', 'Agudo', 'Obtuso', 'Llano'],
  },
  'G1-22': same('A transversal cuts two parallel lines. Angle 6 measures 75°.\nWhat is the measure of angle 4?',
    'Una transversal corta dos rectas paralelas. El ángulo 6 mide 75°.\n¿Cuánto mide el ángulo 4?', ['75°','85°','95°','105°']),
  'G1-23': same('A transversal cuts two parallel lines. Angle 8 measures 85°.\nWhat is the measure of angle 1?',
    'Una transversal corta dos rectas paralelas. El ángulo 8 mide 85°.\n¿Cuánto mide el ángulo 1?', ['80°','85°','90°','95°']),
  'G1-24': same('A transversal cuts two parallel lines. Angle 7 measures 130°.\nWhat is the measure of angle 2?',
    'Una transversal corta dos rectas paralelas. El ángulo 7 mide 130°.\n¿Cuánto mide el ángulo 2?', ['40°','50°','130°','140°']),
  'G2-4': regularChoice,
  'G2-5': regularChoice,
  'G2-6': {
    en: ['Which kind of quadrilateral must always be a regular polygon?', 'Kite', 'Square', 'Rectangle', 'Isosceles trapezoid'],
    es: ['¿Qué tipo de cuadrilátero siempre es un polígono regular?', 'Deltoide', 'Cuadrado', 'Rectángulo', 'Trapecio isósceles'],
  },
  'G2-24': {
    en: ['Which statement is true of all three shapes?',
      'They are regular polygons.', 'All their angles are right angles.', 'All their angles are acute.', 'They are quadrilaterals.'],
    es: ['¿Qué afirmación es cierta para las tres figuras?',
      'Son polígonos regulares.', 'Todos sus ángulos son rectos.', 'Todos sus ángulos son agudos.', 'Son cuadriláteros.'],
  },
  'G3-1': diagramChoice('Which triangle is equilateral?', '¿Qué triángulo es equilátero?'),
  'G3-2': diagramChoice('Which triangle has a right angle?', '¿Qué triángulo tiene un ángulo recto?'),
  'G3-3': diagramChoice('Which triangle is scalene?', '¿Qué triángulo es escaleno?'),
  'G3-4': diagramChoice('Which triangle is isosceles?', '¿Qué triángulo es isósceles?'),
  'G3-5': diagramChoice('Which right triangle is also isosceles?', '¿Qué triángulo rectángulo también es isósceles?'),
  'G3-7': {
    en: ['Which description fits this triangle?',
      'Obtuse', 'Scalene', 'Isosceles', 'Isosceles right'],
    es: ['¿Qué descripción corresponde a este triángulo?',
      'Obtusángulo', 'Escaleno', 'Isósceles', 'Rectángulo isósceles'],
  },
  'G3-9': {
    en: ['Which description fits this triangle?',
      'Right', 'Acute', 'Isosceles', 'Equilateral'],
    es: ['¿Qué descripción corresponde a este triángulo?',
      'Rectángulo', 'Acutángulo', 'Isósceles', 'Equilátero'],
  },
  'G3-21': {
    en: ['A triangle has angles of 90°, 45° and 45°. What kind of triangle is it?',
      'Acute', 'Obtuse', 'Equilateral', 'Isosceles right'],
    es: ['Un triángulo tiene ángulos de 90°, 45° y 45°. ¿Qué tipo de triángulo es?',
      'Acutángulo', 'Obtusángulo', 'Equilátero', 'Rectángulo isósceles'],
  },
  'G3-24': same('In triangle PQR, angle P measures 50° and angle Q measures 30°.\nWhat is the measure of angle R?',
    'En el triángulo PQR, el ángulo P mide 50° y el ángulo Q mide 30°.\n¿Cuánto mide el ángulo R?', ['90°','100°','110°','120°']),
  'G3-25': same('In triangle LMN, angle L measures 40° and angle M measures 70°.\nWhat is the measure of angle N?',
    'En el triángulo LMN, el ángulo L mide 40° y el ángulo M mide 70°.\n¿Cuánto mide el ángulo N?', ['40°','50°','60°','70°']),
  'G3-26': same('In triangle STU, angle S measures 20° and angle U measures 70°.\nWhat is the measure of angle T?',
    'En el triángulo STU, el ángulo S mide 20° y el ángulo U mide 70°.\n¿Cuánto mide el ángulo T?', ['70°','80°','90°','100°']),
  'G4-23': net,
  'G4-24': net,
  'G6-7': circle(true, ['12.56 ft²','25.12 ft²','50.24 ft²','200.96 ft²']),
  'G6-8': circle(true, ['14.13 cm²','28.26 cm²','63.59 cm²','254.34 cm²']),
  'G6-9': circle(true, ['21.98 mm²','43.96 mm²','153.86 mm²','615.44 mm²']),
  'G6-10': circle(true, ['34.54 in²','69.08 in²','379.94 in²','1519.76 in²']),
  'G6-11': circle(true, ['25.12 cm²','50.24 cm²','200.96 cm²','803.84 cm²']),
  'G6-12': circle(true, ['37.68 m²','75.36 m²','452.16 m²','1808.64 m²']),
  'G6-13': circle(false, ['37.68 m','75.36 m','452.16 m','1808.64 m']),
  'G6-14': circle(false, ['87.92 in','175.84 in','204.1 in','2461.76 in']),
  'G6-15': circle(false, ['116.18 mm','147.58 mm','232.36 mm','4298.66 mm']),
  'G6-16': circle(false, ['9.42 ft','18.84 ft','37.68 ft','113.04 ft']),
  'G6-17': circle(false, ['56.52 in','113.04 in','254.34 in','1017.36 in']),
  'G6-18': circle(false, ['12.56 in','113.04 in','50.24 in','200.96 in']),
  'G6-22': same('The center is K. What is the measure of the major arc\nfrom point B to point L?',
    'El centro es K. ¿Cuánto mide el arco mayor\ndesde el punto B hasta el punto L?', ['50°','130°','230°','310°']),
  'G7-6': solid('cylinder','volume',['200.96 cm³','401.92 cm²','803.84 cm²','1607.68 cm³']),
  'G7-7': solid('cylinder','volume',['6.28 ft³','12.56 ft²','12.56 ft³','37.68 ft²']),
  'G7-8': solid('cylinder','volume',['113.04 cm²','169.56 cm³','339.12 cm²','339.12 cm³']),
  'G7-12': solid('cone','volume',['254.34 cm²','1526.04 cm²','2289.06 cm³','6867.18 cm³']),
  'G7-13': solid('cone','volume',['18.84 ft³','37.68 ft³','113.04 ft³','226.08 ft³']),
  'G7-14': solid('sphere','volume',['49.1 in³','58.9 in²','65.4 in³','78.5 in²'],1),
  'G7-15': solid('sphere','volume',['379.94 cm²','1519.76 cm²','4179.34 cm³','5572.45 cm³'],2),
  'G7-20': solid('cylinder','total',['12.56 ft²','12.56 ft³','25.12 ft²','37.68 ft²']),
  'G7-21': solid('cylinder','lateral',['200.96 cm³','401.92 cm²','803.84 cm²','1607.68 cm³']),
  'G7-22': solid('cone','lateral',['28.26 cm²','37.68 cm²','47.1 cm²','75.36 cm²']),
  'G7-23': solid('cone','total',['200.96 ft²','376.8 ft²','427.04 ft²','628 ft²']),
  'G7-24': solid('sphere','total',['49.1 in³','58.9 in²','65.4 in³','78.5 in²']),
  'G7-25': solid('sphere','total',['379.94 cm²','1519.76 cm²','4179.34 cm³','5572.45 cm³']),
  'G8-10': {
    en: ['Which square shows all of its lines of symmetry and no other lines?',
      'Both diagonals and both midlines', 'Both diagonals', 'Both midlines', 'Two off-center lines'],
    es: ['¿Qué cuadrado muestra todos sus ejes de simetría y ninguna otra recta?',
      'Las dos diagonales y las dos rectas medias', 'Las dos diagonales', 'Las dos rectas medias', 'Dos rectas fuera del centro'],
  },
  'G8-11': {
    en: ['What symmetry does this Z design have?', 'No symmetry', 'Two lines of symmetry', 'Rotational symmetry of order 2', 'Rotational symmetry of order 4'],
    es: ['¿Qué simetría tiene este diseño de la letra Z?', 'Ninguna', 'Dos ejes de simetría', 'Simetría rotacional de orden 2', 'Simetría rotacional de orden 4'],
  },
  'G8-12': {
    en: ['What symmetry does this M design have?', 'No symmetry', 'One line of symmetry', 'Two lines of symmetry', 'Rotational symmetry of order 2'],
    es: ['¿Qué simetría tiene este diseño de la letra M?', 'Ninguna', 'Un eje de simetría', 'Dos ejes de simetría', 'Simetría rotacional de orden 2'],
  },
  'G8-13': {
    en: ['What symmetry does this H design have?', 'No symmetry', 'Four lines of symmetry', 'Two lines and a half-turn', 'Four lines and a quarter-turn'],
    es: ['¿Qué simetría tiene este diseño de la letra H?', 'Ninguna', 'Cuatro ejes de simetría', 'Dos ejes y un giro de 180°', 'Cuatro ejes y un giro de 90°'],
  },
  'G8-14': {
    en: ['What symmetry does this S design have?', 'No symmetry', 'Rotational symmetry of order 2', 'Two lines and a half-turn', 'Four lines and a quarter-turn'],
    es: ['¿Qué simetría tiene este diseño de la letra S?', 'Ninguna', 'Simetría rotacional de orden 2', 'Dos ejes y un giro de 180°', 'Cuatro ejes y un giro de 90°'],
  },
  'G8-25': {
    en: ['Compare the two designs, including their colors. Which statement is true?',
      'Both have one line of symmetry.', 'Both have two lines of symmetry.', 'Design 2 has more lines of symmetry.', 'Design 2 has fewer lines of symmetry.'],
    es: ['Compara los dos diseños teniendo en cuenta los colores. ¿Qué afirmación es cierta?',
      'Ambos tienen un eje de simetría.', 'Ambos tienen dos ejes de simetría.', 'El diseño 2 tiene más ejes de simetría.', 'El diseño 2 tiene menos ejes de simetría.'],
  },
  'G9-4': diagramChoice('Which pentagon is similar to the one above the choices?',
    '¿Qué pentágono es semejante al que está arriba de las opciones?'),
  'G9-5': diagramChoice('Which rectangle is similar to the one above the choices?',
    '¿Qué rectángulo es semejante al que está arriba de las opciones?'),
  'G9-6': diagramChoice('Which triangle is similar to the one above the choices?',
    '¿Qué triángulo es semejante al que está arriba de las opciones?'),
  'G9-21': same('Triangles LMN and DEF are similar. What is the scale factor\nfrom triangle LMN to triangle DEF?',
    'Los triángulos LMN y DEF son semejantes. ¿Cuál es el factor de escala\npara pasar del triángulo LMN al DEF?', ['2','3','4','5']),
  'G9-22': same('Two regular pentagons have side lengths of 5 cm and 1.25 cm.\nWhat is the scale factor from the larger pentagon to the smaller one?',
    'Dos pentágonos regulares tienen lados de 5 cm y 1.25 cm.\n¿Cuál es el factor de escala para pasar del pentágono mayor al menor?', ['0.25','3.75','4','6.25']),
  'G10-7': {
    en: ['In which quadrant is the point (4, 5)?', 'Quadrant I','Quadrant II','Quadrant III','Quadrant IV'],
    es: ['¿En qué cuadrante se encuentra el punto (4, 5)?', 'Cuadrante I','Cuadrante II','Cuadrante III','Cuadrante IV'],
  },
  'G11-9': {
    en: ['Which transformation takes triangle ABC to triangle A′B′C′?',
      'Dilation', 'Translation', 'Reflection across the x-axis', 'Reflection across the y-axis'],
    es: ['¿Qué transformación lleva el triángulo ABC al triángulo A′B′C′?',
      'Dilatación', 'Traslación', 'Reflexión respecto al eje x', 'Reflexión respecto al eje y'],
  },
  'G11-11': {
    en: ['Which transformation maps the upper rectangle and its marked vertex\nonto the lower rectangle and its marked vertex?',
      'Dilation', 'Rotation', 'Reflection', 'Translation'],
    es: ['¿Qué transformación lleva el rectángulo superior y su vértice marcado\nal rectángulo inferior y su vértice marcado?',
      'Dilatación', 'Rotación', 'Reflexión', 'Traslación'],
  },
  'G11-14': {
    en: ['Which transformation maps the smaller triangle onto the larger one?',
      'Dilation', 'Rotation', 'Reflection', 'Translation'],
    es: ['¿Qué transformación lleva el triángulo pequeño al más grande?',
      'Dilatación', 'Rotación', 'Reflexión', 'Traslación'],
  },
  'G11-20': same('Dilate about the origin by a factor of 5. Where is F′?',
    'Al dilatar con centro en el origen y factor 5, ¿dónde queda F′?', ['(−10, −2)','(2, 5)','(10, 1)','(10, 5)']),
  'G11-21': same('Dilate about the origin by a factor of 1/2. Where is C′?',
    'Al dilatar con centro en el origen y factor 1/2, ¿dónde queda C′?', ['(1, 1)','(2, 5)','(4, 5)','(16, 20)']),
};
