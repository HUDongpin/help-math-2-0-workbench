import type {HfrPageMeta} from './types';
import type {HfrCanvasGlossarySourceBinding} from './source-canvas-glossary';

const page = "shared-alg001-l06-p038";
const source = "bbd60a3b673fc54b3ea44a20943db33ea556532ddc14789a71aed4dadfe1e9de";
const data = "b7c398ca65efcf71dc08ec06ec2d17db23d3c6126c59842ea1757870d07b2c45";
const frameCount = 409;
const originalDictionary = {
  "en": {
    "assetId": "G678L1KTE01.xml",
    "path": "HELP_KEYTERMS/KT/XML/L1KTE01.xml",
    "sha256": "14d454f4c1c1a6f0939fb80b454fd3e22890eabb4a730c6bfa7efa1d9a2e5e5b"
  },
  "es": {
    "assetId": "G678L1KTS01.xml",
    "path": "HELP_KEYTERMS/KT/XML/L1KTS01.xml",
    "sha256": "3b437b42e75536fa8b4f110325e366c27fbe10a871439d4797650cda4238b407"
  }
} as const;

const entries = [
  {"id":"table","sourceKeyAttribute":"Table","labels":{"en":"Table","es":"Cuadro"},"definitions":{"en":"A diagram, graph or table showing information in an ordered way.","es":"Un diagrama, gráfica o tabla que presenta información en una manera ordenada."}},
  {"id":"output","sourceKeyAttribute":"Output","labels":{"en":"Output","es":"Salida"},"definitions":{"en":"In mathematics, output refers to the result of the action of input, putting data in.","es":"En matemáticas, salida se refiere al acto obtener datos como resultado de ejecutar ciertas operaciones en una función."}},
  {"id":"input","sourceKeyAttribute":"Input","labels":{"en":"Input","es":"Entrada"},"definitions":{"en":"In mathematics, input refers to putting data into something.","es":"En matemáticas, entrada (ingreso) se refiere al acto de poner datos en en algo."}},
  {"id":"equation","sourceKeyAttribute":"Equation","labels":{"en":"Equation","es":"Ecuación"},"definitions":{"en":"A mathematical sentence where both sides of the equal sign (=) have the same value (are equal). For example: 9 + 9 = 3 x 6.","es":"Enunciado de una igualdad en la cual ambos lados del signo igual (=) tienen el mismo valor (son iguales). Por ejemplo: 9 + 9 = 3 x 6."}},
  {"id":"rule","sourceKeyAttribute":"Rule","labels":{"en":"Rule","es":"Regla"},"definitions":{"en":"An expression of how elements in a set are related.","es":"Una expresión de cómo los elementos en un conjunto están relacionados."}},
  {"id":"graph","sourceKeyAttribute":"Graph","labels":{"en":"Graph","es":"Gráfico"},"definitions":{"en":"A visual representation of data or a relationship between two or more items.","es":"Representación visual de información (datos) o de una relación entre dos o más variables."}},
  {"id":"function","sourceKeyAttribute":"Function","labels":{"en":"Function","es":"Función"},"definitions":{"en":"A special relation in which every value of x has one, and only one, value of y.","es":"Relación especial en la cual a cada valor x le corresponde solamente un valor y."}},
].map(term => ({...term, source: originalDictionary}));

const roles = [
  {
    term: {"sourceButtonCharacterId":49,"sourceButtonTagSha256":"54a0accbe6b5dbf0f6b7dae735f4b6aa88d81cba3248cccc035ed62f891d18d5","sourceActionSha256":"a6a2bdb123ab6b84f81f0940c96d476e2f3aa2c0dff6a24b2d9895c5b9a36bb0","sourceKeyAttribute":"Table","dictionaryEntryId":"table"},
    depth: 83, firstFrame: 166, matrix: [0.70583,0,0,0.89771,-4854,465], ratio: 165,
    handler: "button49_release",
  },
  {
    term: {"sourceButtonCharacterId":52,"sourceButtonTagSha256":"d6ab6dff5b98f2c982c0bfff5cc472f1c81b63fc17b6ffdbb2b9b5a42bb935f5","sourceActionSha256":"79bbf680daa68c2f8b7cd35d764b834c1892ffa618538dce0a051abd0020a52c","sourceKeyAttribute":"Output","dictionaryEntryId":"output"},
    depth: 90, firstFrame: 207, matrix: [1.04787,0,0,0.89771,-3581,932], ratio: 206,
    handler: "button52_release",
  },
  {
    term: {"sourceButtonCharacterId":53,"sourceButtonTagSha256":"8f3e5e62ee9ad8bf9f4b5d03ddf8f536725acea49af9e0cde6f05577c612427f","sourceActionSha256":"ee35851233a51074b79fe225f2b68f5e43beda02124a4a603db3eeb1a989f29a","sourceKeyAttribute":"Input","dictionaryEntryId":"input"},
    depth: 92, firstFrame: 207, matrix: [0.82011,0,0,0.89771,-5401,932], ratio: 206,
    handler: "button53_release",
  },
  {
    term: {"sourceButtonCharacterId":57,"sourceButtonTagSha256":"1fa646487502427a7feb3f769c6213940cf3c5fafac8a78869958f8d6ac297bb","sourceActionSha256":"f638bc2f18ad6af5546e35d2d95f76e6d30d5e3693941de7ffca117bbaba78fd","sourceKeyAttribute":"Equation","dictionaryEntryId":"equation"},
    depth: 101, firstFrame: 258, matrix: [1.18861,0,0,0.89771,-339,460], ratio: 257,
    handler: "button57_release",
  },
  {
    term: {"sourceButtonCharacterId":60,"sourceButtonTagSha256":"e1c088e91b25c493982a66ebb37b18794cea4f2b63dc2642efef58672f6b5d97","sourceActionSha256":"d49269966231cd4eb903bcb71905af25db8acd7a83242b5109fab3c973305592","sourceKeyAttribute":"Rule","dictionaryEntryId":"rule"},
    depth: 110, firstFrame: 296, matrix: [0.50415,0,0,0.89771,-1455,1332], ratio: 295,
    handler: "button60_release",
  },
  {
    term: {"sourceButtonCharacterId":64,"sourceButtonTagSha256":"5b96102992eaf3893e06ba264d7a0886a8ad98f4a2a347b0d812dcd837b2716a","sourceActionSha256":"6ec67278f300426bcba13c8c6f3da3fcd83760473b21888d158a084f1f2c76e4","sourceKeyAttribute":"Graph","dictionaryEntryId":"graph"},
    depth: 122, firstFrame: 322, matrix: [0.78015,0,0,0.89771,2689,460], ratio: 321,
    handler: "button64_release",
  },
  {
    term: {"sourceButtonCharacterId":66,"sourceButtonTagSha256":"79810aa5821b72d2cfe97d46fd3bccd7cc49fdc3720aa53073733f59dd2ba05b","sourceActionSha256":"f76be1170416d62cf033e0e094310d9b4d763dd37959cceee3ec8bfdd9957935","sourceKeyAttribute":"Function","dictionaryEntryId":"function"},
    depth: 128, firstFrame: 387, matrix: [1.04787,0,0,0.89771,4324,932], ratio: 386,
    handler: "button66_release",
  },
] as const;
const hitBounds = {"xmin":-570,"xmax":570,"ymin":-200,"ymax":200};
const hitRecord = {"states":8,"charId":48,"depth":1,"m":[1,0,0,1,0,0],"cx":[256,256,256,256,0,0,0,0]};
const controls = roles.map(({term,...placement}) => ({
  ...term, ...placement, lastFrameExclusive: frameCount + 1,
  hitCharacterId: 48, hitBounds, hitRecord,
}));

export const ALG_L06_P038_CANVAS_GLOSSARY_SOURCE_BINDINGS = {
  [page]: {
    animationId: page, sourceSwfSha256: source, dataSha256: data,
    rootFrame: 6, rootFrameCount: 13, characterId: 67, depth: 2, frames: frameCount,
    primaryMatrix: [1, 0, 0, 1, 8248, 6466],
    sourceGlossary: {pageKey: page, sourceSha256: source, terms: roles.map(role => role.term)},
    controls,
  },
} satisfies Readonly<Record<string,HfrCanvasGlossarySourceBinding>>;
export const ALG_L06_P038_CANVAS_GLOSSARY_METADATA: Readonly<Record<string,Partial<HfrPageMeta>>> = {
  [page]: {
    "key": "shared-alg001-l06-p038",
    "lessonKey": "shared-alg001-l06",
    "sourceSha256": "bbd60a3b673fc54b3ea44a20943db33ea556532ddc14789a71aed4dadfe1e9de",
    "compiler": "hfr-compile 0.1.3-candidate",
    "sourceRootFrameCount": 13,
    "stage": {
      "width": 800,
      "height": 600,
      "fps": 12
    },
    "progressTimeline": 67,
    "progressFrameCount": 409,
    "completionMode": "timeline",
    "hasSpanishNarration": true
  },
};
export const ALG_L06_P038_CANVAS_GLOSSARY_ENTRIES = {[page]: entries};
