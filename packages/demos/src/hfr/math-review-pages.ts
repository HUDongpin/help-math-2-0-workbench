import type {PageData} from './types';
import {instructionPages} from './instruction-pages';

type ReviewedPractice = {
  readonly hold: number;
  readonly buttons: readonly number[];
  readonly buttonNumbers?: readonly number[];
  readonly right: readonly [number, number, number, number];
  readonly wrong: readonly [number, number, number];
  readonly en: string;
  readonly es: string;
};

// These edits are bound to specific CP2282 data, not every lesson with the same title.
export type ReviewedPage = {
  readonly source: string;
  readonly data: string;
  readonly sprite: number;
  readonly quiz?: string;
  readonly narration?: string;
  readonly practice?: ReviewedPractice & {readonly following?: readonly ReviewedPractice[]};
};

const pages: Readonly<Record<string, ReviewedPage>> = {
  ...instructionPages,
  'shared-dat001-l04-p027': {
    source: 'b505674bd52143bfb5b424b58a18523d4b21358bb886e4968941e48ade19efe5',
    data: '2e14ed7d6971de780d92c689ee4d50077ad54f016daeed05c059690c3174a95d',
    sprite: 255,
  },
  'shared-dat001-l07-p050': {
    source: '2ca7a661b7ad694500584529a1e84e0f3ca872fe7886e8c5062f685b4d0232b3',
    data: 'e99908e4f483ecb6e00fd466396327856e775e2b0db02b0a848b69e42a99f054',
    sprite: 1127, quiz: 'D7',
  },
  'shared-dat001-l07-p035': {
    source: '2296a274ee063ec7f8641d1183c1e1f580d35ef814f1e4f168ac0b002140e187',
    data: '1bec61c21d67a4bc2ed01ef6c4a58b30e46bf0489da7a115616531e7bed47637',
    sprite: 216, narration: 'media/stream7_tl216.mp3',
    practice: {
      hold: 205, buttons: [32, 33, 33, 33], right: [211, 154, 190, 162], wrong: [122, 72, 103],
      en: 'The 5 people who do both are counted twice. Subtract them once.',
      es: 'Las 5 personas que hacen ambas cosas se cuentan dos veces. Réstalas una vez.',
    },
  },
  'shared-nms002-l06-p010': {
    source: '492af2eb0b04af9616b9bc1f195f9abfc50d743b079779505b758099a6264cea',
    data: '19e312bbda0049d1931c565cb36fb2c30d725adb7936494e0a68b291958ce45c',
    sprite: 48, narration: 'media/stream0_tl48.mp3',
  },
  'shared-nms002-l07-p031': {
    source: '8d122fc6b58217a45097b3f10291a35670d01ad9429bd247ecb7a9a14ec3fd03',
    data: '45c0191d138d49d68a295bdc6f6a8b5da4cfc22e5ac42cc43e83fa91f37f6b81',
    sprite: 41, narration: 'media/stream0_tl41.mp3',
  },
  'shared-nms002-l08-p060': {
    source: '81f989d73d1ee6d576d5895f719ec6b36b3ad9109e88f5e289c0db3174df6837',
    data: '9a93cdb4dca6c86bf8ed39da75e74e08f34db3d8b6240d781e1aab4344f2ced6',
    sprite: 840, quiz: 'N8',
  },
  'shared-nms002-l10-p049': {
    source: '039258fd77e5b353038c33ba077417423d52229f5b60bd4fb8fca1dfa9e025bc',
    data: '795fec11f5dee02b89dc162fa2d4c1bb7868fa34e50bd39ba15c7881d85f07f8',
    sprite: 1043, quiz: 'N10',
  },
  'shared-nms002-l12-p065': {
    source: '6e17ccd0e66a3818f0329314b1fba76f02dfc3349c29b678c7e1c049169e8a59',
    data: '9d87914e41ae1e4918e0dfc77b42e3de8800641ea409ece2b615ceb94ba4a85b',
    sprite: 947, quiz: 'N12',
  },
  'shared-geo001-l05-p051': {
    source: '36ab703ce24923f649906b88163731ceba3ccbc11c6be2ed11b9c3364395c9ec',
    data: '90b23ff620f419c95bbee6198591ec47fa35893ee6977179c3887fa4f8378e61',
    sprite: 1002, quiz: 'G5',
  },
  'shared-geo001-l07-p023': {
    source: '333589c0740ba3cb2aa6d35a976b112f0d1f3f8de9ff758ce46145729463c8af',
    data: 'e1d37d12a3ffec2a72310543f49e6c54b0cd9ba93adef53723bc5ecd94a23198',
    sprite: 76,
  },
  'shared-geo001-l07-p063': {
    source: '7002c5ee6dcfb212e989853969758a141a98ca69b1fb73519bb56ee45fdf262e',
    data: '208e5a56906f75083b3c3d1769c97e57fd8481ea683309cf9c8c800818d92b4e',
    sprite: 1156, quiz: 'G7',
  },
  'shared-geo001-l09-p044': {
    source: 'afc602e6bdca70cc2654212f6d2dbbcf8cf8bd6f0bb5c8418def5db7785cae54',
    data: '2f21f2bf794fa072aa99d247debabac3878721294daba50adac24861542f0172',
    sprite: 1043, quiz: 'G9',
  },
  'shared-geo001-l10-p042': {
    source: 'f9e724a27b25f4ed8a9febea217225340c1841898816e96013c43bfdf656109e',
    data: 'e9c16dc1c3433ad9ad8c8def7f08f70de0676e8c2c6fc4d1229f45f6c0b9582f',
    sprite: 1059, quiz: 'G10',
  },
  'shared-geo001-l11-p031': {
    source: '443a4037a0ba9f935c2b6a47e519e4dcda9f2cf3956f5de59f394c6b5f241924',
    data: '76722b935633fa337e67da25b5598b62f94f91819b2a49c9e2698fe260a9cb7d',
    sprite: 134,
  },
  'shared-alg001-l03-p056': {
    source: '99c8c6d0ce79d64af49d9e87a5abeb89160045ff0459fe9ae66ec8d2d0fe4f06',
    data: '8f2a587952d9f60d05d0279321da77bb0d1051e545e70beb13590ba3f9f31e1e',
    sprite: 969, quiz: 'A3',
  },
  'shared-alg001-l04-p053': {
    source: '8364931b125db4ed576ac11ac76f485ae48cd48b64920bf33868b63dbd971423',
    data: 'bb6177b031daa8d6dd822f251a6394a16aa30dab736c746ba8fd7251b956556b',
    sprite: 1327, quiz: 'A4',
  },
  'shared-dat001-l01-p056': {
    source: 'e1933dca210716fee4e0566407dbab5cb7407b23cba65fda75ad83ecb485ed39',
    data: '3376b7b73265cd74f044ced582b16db98bb6ceb55fbe95923fd0468a26c40a85',
    sprite: 1018, quiz: 'D1',
  },
  'shared-dat001-l05-p061': {
    source: 'bc6d0873f4f45b1b96b1498a186795fcd1e49fd1cf41610590e391559ac9ce6c',
    data: '502c2267d086dbaddce66124859a22d537ccc248796e748c774988e533b6ec00',
    sprite: 1199, quiz: 'D5',
  },
  'shared-geo001-l04-p044': {
    source: '1fb9b8f1e6c9c606aaaa3f3543cc97618fca072ab375bf4672dfb445b2c7cb03',
    data: 'da53754bf0d36d5e675fcd5e547d64b789a779989c86c2471058deb3c2e04b84',
    sprite: 1012, quiz: 'G4',
  },
  'shared-dat001-l04-p039': {
    source: 'e44c4b2fca1480c0c48dbfa0f8c8d99780366b4de400f1435d959ec68449f366',
    data: '3818b7d1b24db8773b6670b4a7d1a880802b82ccac6f794d7091767da909efdf',
    sprite: 1146, quiz: 'D4',
  },
  'shared-nms002-l06-p029': {
    source: '214a069d1eac64e870ce8300e912fb9504139d86910a013b39269873a3d561bb',
    data: 'a611fada700052146faadc62c6ef76de313f7632b1575def77b6ed9f1c42c021',
    sprite: 38, narration: 'media/stream0_tl38.mp3',
  },
  'shared-nms002-l01-p047': {
    source: '748d7393d44dcfe9110ff429d0d8adcd6ec872bbf28a4ab6d2c4a4237f394647',
    data: '2fc2f471d3734492b2b8a0eb7e027c9ee93adceca084a69edafbdc9c987ef795',
    sprite: 1024, quiz: 'N1',
  },
  'shared-nms002-l02-p064': {
    source: 'f655f05d7be5576503a66f52909b322bd3fce3e7b51a7fcda52291f755bf346c',
    data: '4a39f6ca65dc6a9ce2f373c31241c6368f2a36a22a4ffbec5494db48bab6dd0d',
    sprite: 1258, quiz: 'N2',
  },
  'shared-alg001-l01-p056': {
    source: '330ae4d20a58e6847c9160fc50c9b0781e3c104ce5183140243d6ceb9f7ea953',
    data: 'ac0d1c6e70cbdfa1bea9583381e72fc0b22354bfce3b27012e5a23153c7513fb',
    sprite: 1113, quiz: 'A1',
  },
  'shared-alg001-l02-p058': {
    source: '0b63ef1c86e3a81dc1b625e2e8384fba913be992efa44c5d5da1acd4ececa7f9',
    data: '2bb0f194e68e6be2318a8ac2c841c0fafc1e7fd2182cd6bb52a6b0eb1fcf84cb',
    sprite: 795, quiz: 'A2',
  },
  'shared-alg001-l05-p063': {
    source: 'cd384cf1c072b04a7d00488a3f1953e5804107ea2918124e047d775afd1d2266',
    data: 'dffeb9f61bb47898cafccc452277a38ee6dbdeda8d6a31b549bbfe056a9df803',
    sprite: 905, quiz: 'A5',
  },
  'shared-alg001-l06-p060': {
    source: '3228fd031f09bc4f888e35328c4c3ffc1b7a85d430e62af77335fadcd3214832',
    data: '5baf4d20bdebb4392806e0b701de3bda2e186a52e1e55d82df76b58c974d18f1',
    sprite: 973, quiz: 'A6',
  },
  'shared-alg001-l07-p062': {
    source: '577ab968e3c2b0a287b69657bdf15330b6144c7be27ae62198512542e3106ed2',
    data: '771475f8aac71546d95aed90daae06244da91b89bccb8577f81d5376a9c2ef6e',
    sprite: 1383, quiz: 'A7',
  },
  'shared-alg001-l08-p050': {
    source: '2c7dcd30a9d03bb79b26619447a702d44b9f3cdd060db44eb7fbf6b23a66f22a',
    data: '9a1c49cbdc3f166ea332dd13ecb8509f049f7f265343733797fd8687dbd5cd9a',
    sprite: 960, quiz: 'A8',
  },
  'shared-alg001-l09-p041': {
    source: 'a3706178cef1f10fd9d99c430114951bd1c9a07f9c16fc6e66c1d906b6e86af8',
    data: 'ce6399862517c00ae293498b8ec856d25f2386c508b67a8b1b18a15257df214e',
    sprite: 855, quiz: 'A9',
  },
  'shared-alg001-l10-p052': {
    source: '7fc3178280dc2ba358740ee043a693da97ebaf8deb9e6ca8ccf8119adefce7fb',
    data: '846616b980fac2d9248ca61dfa60eaa6b1ce94896b0bc013508d2e494ae06ba0',
    sprite: 991, quiz: 'A10',
  },
  'shared-alg001-l11-p044': {
    source: 'd17c24baef9bf9ea87eefae6cf5d317ad50a211035cd997e0cfba16eb6390ff1',
    data: 'ddee949e622ce0088defb702bf507560e6e6f5c8cd083ee822a14f8f66a292c4',
    sprite: 1083, quiz: 'A11',
  },
  'shared-alg001-l12-p052': {
    source: '3e58bac8cd3821ed3cc3488b83ff621091ae5d0782940bb20034207c29c8dfca',
    data: '07aa4ffa9173f3e87378d3abdad2d1a07f586ec4c690073931540242cb02f716',
    sprite: 1010, quiz: 'A12',
  },
  'shared-dat001-l02-p053': {
    source: '3c34eeb4095e02cc44aa5c0fbc1c51ad52b222b8ea6ab23bb1286680f760b3d7',
    data: 'dc60ef5c84502e4f0bef512eeea6ff70ce3c2f360dc57fd6616dba1337ecc90c',
    sprite: 1301, quiz: 'D2',
  },
  'shared-dat001-l03-p063': {
    source: '58ebb41bfcaafb402ec6b71928f292f363b7fc4cd5e277bf08d511b137920b0b',
    data: '27187883985bfdb3a7e2adf42b560072d3de39d4009920f3cf0afd42e08cf748',
    sprite: 1125, quiz: 'D3',
  },
  'shared-dat001-l06-p046': {
    source: '7eb2640d40ca566644dc0af18d137f799f91d151780e23fd695185bac0be5683',
    data: '287deddb373ac71e2f338d2ac6cd2d184d941179b35555d49cc90745b2653ad4',
    sprite: 1173, quiz: 'D6',
  },
  'shared-dat001-l08-p034': {
    source: '2c52c97a1847d2a1c367a6658a5b1e272bae74e3dea43f2b2b803ad95c21f3d1',
    data: 'dc52113282d6f45577323a97a582ac844915a7eb02e7354f398f083ca06c1e5a',
    sprite: 1170, quiz: 'D8',
  },
  'shared-geo001-l01-p059': {
    source: '833a00563f60436958139b862e9966d1a84cb1121865adf8b722ba5a3efc54ce',
    data: 'ff1110a89cd212ec86a6ad7788463685a9f32da2478b7916d289d0f4f1155d7a',
    sprite: 903, quiz: 'G1',
  },
  'shared-geo001-l02-p051': {
    source: 'ce6c61990fa2dd509770bcf13b752b57984cedb68e6fac6f246b70e44e2b4b2d',
    data: '9b559dc570fdbb554a1bb884ea306be6463bebe92c3e78d4555ddeb5b8ec90c7',
    sprite: 849, quiz: 'G2',
  },
  'shared-geo001-l03-p049': {
    source: '00ab6183a197d05081874155a93bb046c0395ad1d46b588c71aec747425d9c62',
    data: 'e1bad936552489b6ecf2deb248dc8393b05df7a1296719081b6c9e9cb04b3488',
    sprite: 980, quiz: 'G3',
  },
  'shared-geo001-l06-p054': {
    source: 'c848bb623f35712a4e7c49d7be9be52af0fe2f72f324a71e4abf55f743896b22',
    data: '65baa1c395f8f4e7accad1a9698d14243dda1b0bd90a9b92e0e9fad1ee0a56fe',
    sprite: 1070, quiz: 'G6',
  },
  'shared-geo001-l08-p047': {
    source: '3ae8da466fa08825bae095a3d3189b5d2382c4e8e9d626bba10f1ce824a34698',
    data: '1ded4bf939d30a520609ca2de75111bc40387d3a095b6b750c1ff9732e359063',
    sprite: 939, quiz: 'G8',
  },
  'shared-geo001-l11-p052': {
    source: 'fb449d4c51518c665613d3dd5c51dec00b47bfedd8335c2bc791fcb9a20d3970',
    data: 'f10cc78074605ad9ec35777edcdfc16f1396a7d0d386a21e238593e25cb07d81',
    sprite: 1033, quiz: 'G11',
  },
  'shared-geo001-l12-p039': {
    source: '72dac662098b60ea811b7c4620c97745159ee0f4c978cdbaafa2f28362ee7b10',
    data: 'b7a3e7e91ec42e1bd341130627602f203242a3f86df829e5f58bb7da120fb7b7',
    sprite: 1042, quiz: 'G12',
  },
  'shared-nms002-l03-p056': {
    source: 'd44b7e2be3eddc1efd3b4c3c9530cf722b215f2f6a06ad54a52e175084f2f080',
    data: '2d0ef5425a84d2360b67477d6c1ba80eb1ef9a4ba2d0382f9f9a6bdea9137033',
    sprite: 1367, quiz: 'N3',
  },
  'shared-nms002-l04-p045': {
    source: '12e49806b18a3a198330499b41f1af082fa2d74dc08d35d1421932d3f8baf506',
    data: 'ad557558fde16ae562d6191a74344844ee6656beb6856507a43bfb6998602c3b',
    sprite: 1435, quiz: 'N4',
  },
  'shared-nms002-l05-p049': {
    source: '0ba4cd5d1fcd7c9b1afa8784d4f09e4b0614bb41b6b2b794c5b36a8bbae9ead5',
    data: '6c06af66c3093c188031c5dd2d81d542f33cd2676b47c1c569a611d1ce0bffe8',
    sprite: 1175, quiz: 'N5',
  },
  'shared-nms002-l06-p051': {
    source: 'e2cea0a2f1b240b4cb1843e7c586cd8beb6ea732c3b1ba40a7b9496ddd767e90',
    data: '628a2283f0b3ddb5c9da821136b00b23b216ff0118d44b7f0b5369c54ef70afc',
    sprite: 1036, quiz: 'N6',
  },
  'shared-nms002-l07-p052': {
    source: 'cda00c06a90a648e6fff05be0ae321795210a09b4483839a0ecf8cd3062c8cb4',
    data: 'f660131cd4bce5d4f522f98b7cbfaf44fdbeb9cde5cc3429bd2a001f0bb1a425',
    sprite: 979, quiz: 'N7',
  },
  'shared-nms002-l09-p053': {
    source: 'e97fe733176f0a901c62e3aa4a82b2719348af12357d42261e00cbe0f2abec80',
    data: '6b855ee893fb25a90db8bd8fe1f9aa20b1e84f7bbc2501951fe1c6db56d04bb0',
    sprite: 808, quiz: 'N9',
  },
  'shared-nms002-l11-p047': {
    source: 'ad86d2fce355dce6a09ae1aa15527465157e0f8f6c0c29fa1aa7376f1dace8c7',
    data: 'f913e1197a4d4580e146fb754c0921fa16df8fdc55a82bc16099a7a1bdeb29b7',
    sprite: 788, quiz: 'N11',
  },
};

export const reviewedPageIds = Object.keys(pages);
export const reviewedQuizSources: Readonly<Record<string, string>> = Object.fromEntries(
  reviewedPageIds.filter(id => pages[id].quiz).map(id => [id, pages[id].source]),
);

export function isReviewedPage(id: string): boolean {
  return Object.hasOwn(pages, id);
}

export function isReviewedQuizPage(id: string, source: string): boolean {
  return Object.hasOwn(reviewedQuizSources, id) && reviewedQuizSources[id] === source;
}

export function reviewedPage(data: PageData, digest: string): ReviewedPage | undefined {
  const page = pages[data.placement.animationId];
  if (!page) return;
  if (page.source !== data.source.sha256 || page.data !== digest ||
      data.dictionary[page.sprite]?.kind !== 'sprite') throw new Error('MATH_REVIEW_DATA_MISMATCH');
  return page;
}

export function reviewedQuizPage(id: string, source: string) {
  const page = pages[id];
  return page?.source === source && page.quiz ? page : undefined;
}
