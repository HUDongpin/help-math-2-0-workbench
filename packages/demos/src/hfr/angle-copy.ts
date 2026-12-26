import type {LessonCaptions} from './instruction-copy';

const scale = {
  en: ['Find the scale with 0° on the ray along the straight edge.',
    'Follow that same scale to the other ray. Read the number there.'],
  es: ['Busca la escala cuyo 0° está en el rayo que sigue el borde recto.',
    'Sigue esa misma escala hasta el otro rayo. Lee ese número.'],
};
const opening = {
  en: ['An ', 'angle', ' is ', 'formed', ' where two ', 'lines', ', ', 'line segments', ', or ', 'rays', ' meet or ', 'intersect', '.'],
  es: ['Un ', 'ángulo', ' se ', 'forma', ' donde dos ', 'rectas', ', ', 'segmentos', ' o ', 'rayos', ' se ', 'cortan', '.'],
};
const straight = {en: 'Straight angle', es: 'Ángulo llano'};
const right = {en: 'Right angle', es: 'Ángulo recto'};
const acute = {en: 'Acute angle', es: 'Ángulo agudo'};
const obtuse = {en: 'Obtuse angle', es: 'Ángulo obtuso'};
const complement = {en: 'Complementary angles', es: 'Ángulos complementarios'};

export const angleCopy: LessonCaptions = {
  'shared-geo001-l01-p009': {
    9: {en: 'Parallel lines', es: 'Rectas paralelas'},
  },
  'shared-geo001-l01-p011': {
    88: {
      en: ['A ', 'line segment', ' has two endpoints on a ', 'line', '.'],
      es: ['Un ', 'segmento', ' tiene dos extremos en una ', 'recta', '.'],
    },
  },
  'shared-geo001-l01-p014': {
    96: {
      en: ['A ', 'line segment', ' includes both endpoints and all points between.'],
      es: ['Un ', 'segmento', ' incluye sus dos extremos y todos los puntos entre ellos.'],
      endInset: -288,
    },
  },
  'shared-geo001-l01-p016': {
    88: {
      en: ['Parallel lines', ' are ', 'lines', ' in one plane that never ', 'cross', '.'],
      es: ['Las paralelas', ' son ', 'rectas', ' del mismo plano que no se ', 'cortan', '.'],
    },
  },
  'shared-geo001-l01-p019': {
    91: opening,
    148: {en: ['90 ', 'degrees'], es: ['90 ', 'grados'], shift: {en:{0:-15},es:{0:-15}}},
  },
  'shared-geo001-l01-p022': {
    88: {en: 'Types of angles', es: 'Tipos de ángulos'},
    90: right, 93: acute, 96: obtuse, 99: straight,
    101: right, 116: acute, 127: obtuse, 141: straight,
    105: {en: ['measures', ' exactly 90°.'], es: ['mide', ' exactamente 90°.']},
    118: {en: 'measures more than 0° and less than 90°.', es: 'mide más de 0° y menos de 90°.'},
    129: {en: 'measures more than 90° and less than 180°.', es: 'mide más de 90° y menos de 180°.'},
    143: {en: 'measures 180°.', es: 'mide 180°.'},
  },
  'shared-geo001-l01-p023': {
    83: {en: 'Protractor', es: 'Transportador'},
    115: right, 123: straight, 125: obtuse, 128: acute,
  },
  'shared-geo001-l01-p024': {
    85: acute, 88: straight, 90: obtuse, 94: right,
    137: right, 142: acute, 172: obtuse, 176: straight,
  },
  'shared-geo001-l01-p025': {
    97: {
      en: ['Complementary angles', ' are two ', 'angles', ' whose ', 'sum', ' is 90°.'],
      es: ['Ángulos complementarios', ' son dos ', 'ángulos', ' cuya ', 'suma', ' es 90°.'],
    },
  },
  'shared-geo001-l01-p026': {
    85: {
      en: ['Supplementary angles', ' are two ', 'angles', ' whose ', 'sum', ' is 180 ', 'degrees', '.'],
      es: ['Ángulos suplementarios', ' son dos ', 'ángulos', ' cuya ', 'suma', ' es 180 ', 'grados', '.'],
    },
  },
  'shared-geo001-l01-p028': {
    83: {
      en: ['A ', 'transversal', ' is a ', 'line ', 'that ', 'crosses', ' or ', 'intersects', ' lines at different points.'],
      es: ['La ', 'transversal', ' es la ', 'recta ', 'que ', 'cruza', ' o ', 'corta', ' rectas en puntos distintos.'],
    },
  },
  'shared-geo001-l01-p037': {
    25: {
      en: ['Describe the ', 'lines', ' as fully as possible.'],
      es: ['Describe las ', 'rectas', ' con todos los detalles.'],
      endInset: -169,
    },
    28: {en: 'Parallel', es: 'Paralelas'},
    34: {en: 'Intersecting without right angles', es: 'Se cortan sin formar ángulos rectos', endInset: -209},
    225: {en: 'Intersecting without right angles', es: 'Se cortan sin formar ángulos rectos', endInset: -209},
    '31@42': {en: 'Parallel and perpendicular', es: 'Paralelas y perpendiculares', endInset: -148},
    '31@89': {en: 'Parallel and perpendicular', es: 'Paralelas y perpendiculares', endInset: -148},
    '31@33': {en: 'Perpendicular', es: 'Perpendiculares'},
    218: {en: 'Intersecting and perpendicular', es: 'Se cortan y son perpendiculares'},
  },
  'shared-geo001-l01-p042': {137: scale},
  'shared-geo001-l01-p043': {
    301: {en: 'ray QP', es: 'rayo QP'},
    303: {en: 'line PQ', es: 'recta PQ'},
    305: {en: 'ray PQ', es: 'rayo PQ'},
    307: {en: 'line segment PQ', es: 'segmento PQ', shift: {es:{0:24}}},
  },
  'shared-geo001-l01-p044': {
    134: scale,
    136: {
      en: ['Right angles',' make ','square corners',' and ','measure',' 90 ','degrees.',
        'Acute angles',' are less than ','right angles',' and ','measure',' between 0 and 90 degrees.',
        'Obtuse angles',' are greater than ','right angles',' and ','measure',' between 90 and 180 ','degrees.',
        'Straight angles',' ','measure',' 180 ','degrees','. Their sides lie on straight ','lines.'],
      es: ['Los ángulos rectos',' forman ','esquinas cuadradas',' y ','miden',' 90 ','grados.',
        'Los agudos',' son menores que los ','rectos',' y ','miden',' entre 0 y 90 grados.',
        'Los obtusos',' son mayores que los ','rectos',' y ','miden',' entre 90 y 180 ','grados.',
        'Los llanos',' ','miden',' 180 ','grados','. Sus lados forman líneas ','rectas.'],
    },
    328: right, 330: acute, 332: obtuse, 334: straight, 367: obtuse,
  },
  'shared-geo001-l01-p045': {
    276: {en: 'They are parallel lines', es: 'Son rectas paralelas'},
    278: {en: 'They intersect at one point', es: 'Se cortan en un punto'},
    280: {en: 'They are perpendicular lines', es: 'Son rectas perpendiculares'},
    282: {en: 'They are the same line', es: 'Son la misma recta'},
  },
  'shared-geo001-l01-p046': {
    402: {
      en: ['Angle',' 1 ','measures ','115 ','degrees','. Lines X and Y are parallel.'],
      es: ['El ángulo',' 1 ','mide ','115 ','grados','. X e Y son paralelas.'],
      endInset: -220, size: 18,
    },
    430: {en: ['What is the ','measure',' of ','angle',' 8?'], es: ['¿Cuál es la ','medida',' del ','ángulo',' 8?']},
    136: {
      en: ['In this ','diagram,',' ','opposite angles',' are equal in ','measure','. Angles 1 and 3 have equal ','measure','.',
        'With X parallel to Y, angles 1 and 5 both ','measure ','115 ','degrees','. So does angle 7. Angle 8 ',
        'is ','supplementary',' to angle 7. To find the measure of angle 8, subtract 115 degrees ',
        'from 180 degrees. ','Point to the words below for definitions.'],
      es: ['En el ','diagrama,',' los ','ángulos opuestos',' tienen igual ','medida','. Los ángulos 1 y 3 tienen igual ','medida','.',
        'Por ser X e Y paralelas, el 1 y el 5 ','miden ','115 ','grados','. El 7 también. El ángulo 8 ',
        'es ','suplementario',' del ángulo 7. Para hallar la medida del ángulo 8, resta 115 grados ',
        'de 180 grados. ','Señala las palabras para ver su significado.'],
    },
  },
  'shared-geo001-l01-p047': {
    329: {en: 'Opposite angles', es: 'Ángulos opuestos'},
    331: complement, 449: complement,
    333: {en: 'Supplementary angles', es: 'Ángulos suplementarios'},
    335: {en: 'Straight angles', es: 'Ángulos llanos'},
  },
  'shared-geo001-l01-p049': {
    164: {en: 'BC and DE are parallel', es: 'BC y DE son paralelas', size: 13},
    303: {en: ['The ','measure',' of ', 'is 30°.'], es: ['La ','medida',' de ', 'es 30°.']},
    311: {en: ['              What is the ', 'measure of          ?'], es: ['              ¿Cuál es la ', 'medida de           ?']},
    320: {en: '45 degrees', es: '45 grados'},
    323: {en: '75 degrees', es: '75 grados'},
    326: {en: '150 degrees', es: '150 grados'},
    329: {en: '30 degrees', es: '30 grados'},
  },
  'shared-geo001-l01-p055': {
    200: {
      en: ['Right angles',' have',' square corners ','and',' measure ','90 ','degrees','.',
        'Acute angles measure',' less than ','right angles','. Acute angles ','measure',' ',
        'between 0 and 90 ','degrees','.',
        'Obtuse angles measure more',' than ','right angles','. Obtuse angles ',
        'measure',' between 90 and 180 ','degrees','.',
        'Straight angles measure',' 180 ','degrees','. Their sides lie on straight ','lines','.'],
      es: ['Los rectos',' forman',' esquinas cuadradas ','y',' miden ','90 ','grados','.',
        'Los agudos miden',' menos que los ','rectos','. Los agudos ','miden',' ',
        'entre 0 y 90 ','grados','.',
        'Los obtusos miden más',' que los ','rectos','. Los obtusos ',
        'miden',' entre 90 y 180 ','grados','.',
        'Los llanos miden',' 180 ','grados','. Sus lados forman líneas ','rectas','.'],
    },
    224: {
      en: ['Right angles',' have ','square corners',' and ','measure',' 90 ','degrees','.',
        'Acute angles',' ','measure',' less than ','right angles','. Acute angles ','measure',' ',
        'between 0 and 90 ','degrees','.',
        'Obtuse angles measure more ','than',' right angles','. Obtuse angles ','measure',' ',
        'between 90 and 180 ','degrees','.',
        'Straight angles measure',' 180 ','degrees ', 'with both sides on straight ','lines','.'],
      es: ['Los rectos',' forman ','esquinas cuadradas',' y ','miden',' 90 ','grados','.',
        'Los agudos',' ','miden',' menos que los ','rectos','. Los agudos ','miden',' ',
        'entre 0 y 90 ','grados','.',
        'Los obtusos miden más ','que',' los rectos','. Los obtusos ','miden',' ',
        'entre 90 y 180 ','grados','.',
        'Los llanos miden',' 180 ','grados ', 'y sus lados forman líneas ','rectas','.'],
    },
  },
  'shared-geo001-l01-p056': {
    199: {
      en: ['The measures of these two ','angles',' total 90 ','degrees',', so ','they are ','complementary','.'],
      es: ['Las medidas de estos dos ','ángulos',' suman 90 ','grados',', así ','que son ','complementarios','.'],
    },
    203: {
      en: ['Angle 1 measures 40°.','Angle 2 measures 50°.','50° + 40° = 90°.'],
      es: ['El ángulo 1 mide 40°.','El ángulo 2 mide 50°.','50° + 40° = 90°.'],
    },
  },
  'shared-geo001-l01-p057': {
    99: {
      en: ['Corresponding angles',' are ','angles',' in the same relative ','position',' in ','similar ','or ',
        'congruent polygons','. Here we compare positions at two crossings.'],
      es: ['Ángulos correspondientes',' son ','ángulos',' con la misma ','posición',' en ','figuras',' ',
        'similares o congruentes','. Aquí comparamos posiciones en dos cruces.'],
    },
    100: {
      en: ['With parallel lines they have equal ','measure','.'],
      es: ['En rectas paralelas tienen igual ','medida','.'],
    },
  },
};
