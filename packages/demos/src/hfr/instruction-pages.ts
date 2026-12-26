import type {ReviewedPage} from './math-review-pages';

// Non-bank instructional corrections for the original CP2282 data pack.
// Button arrays are indexed by source instance number, not by the printed letter.
export const instructionPages: Readonly<Record<string, ReviewedPage>> = {
  'shared-alg001-l01-p026': {
    source: '5d1fe731926ce7d0d2f4b38ceb4da023d6121d692e96b4041395381a3e4a13a0',
    data: 'ae338eabb610c7f1b9f5f57a210e279f11447a500f655d4b3c39918fb0e65ba1',
    sprite: 55, narration: 'media/stream0_tl55.mp3',
  },
  'shared-alg001-l01-p032': {
    source: 'ccd602b86b5ac3ca07491c2dc89a8fa6bac9a7d137bf23b99028e841c1b8c545',
    data: '83b207ccf44f29327b18e8053b166fc336470761047db40951090befdc852077',
    sprite: 38, narration: 'media/stream0_tl38.mp3',
  },
  'shared-alg001-l01-p034': {
    source: '9050d62c6a1786af15ac5c72f4d11e8acfe2bc5b12186d35240d2cab733e2d19',
    data: '08cd59f2767432e274a0451d0d1dfec40137c586aacf59082afb32e350df07b8',
    sprite: 271, narration: 'media/stream7_tl271.mp3',
    practice: {
      hold: 262, buttons: [236, 237, 239, 238], right: [174, 161, 140, 114], wrong: [234, 201, 215],
      en: "Compare the five bar heights with the five counts.",
      es: "Compara las cinco alturas con las cinco cantidades.",
    },
  },
  'shared-alg001-l01-p038': {
    source: '264fc96dc3f46bb6d443af5496c64d2cf8b7bdac3de3ee96a1217e65872147ef',
    data: '6bbd543ec00e0d647eba66f9fd0c07fcb004d68c1b21741c34ae2e717cb3628a',
    sprite: 237,
    practice: {
      hold: 74, buttons: [56, 57, 56, 56], right: [157, 90, 103, 141], wrong: [204, 172, 187],
      en: "Order the values. Add the two middle numbers and divide the sum by 2.",
      es: "Ordena los datos. Suma los dos del centro y divide la suma entre 2.",
    },
  },
  'shared-alg001-l01-p042': {
    source: 'cf70777629329ff73184c6589f7c02249cc6800a60ae62101a0157302f7a47ae',
    data: 'd0ab6167f24db13bb55a4b727137775a835a97368b18708859b913e94c69d94e',
    sprite: 305, narration: 'media/stream8_tl305.mp3',
    practice: {
      hold: 111, buttons: [133, 134, 136, 135], right: [281, 215, 227, 265], wrong: [201, 170, 185],
      en: "Follow the points from left to right. Does weight tend to rise or fall?",
      es: "Observa los puntos de izquierda a derecha. ¿El peso suele subir o bajar?",
    },
  },
  'shared-alg001-l02-p011': {
    source: '49923b9678dd85a9332d4346994be0c1073a5cda5bbac55a1f731abf65717b9a',
    data: 'b19e49f171122df12d90e837fe24c7a8e74993b59aaaacf640c7d33aeb1b3364',
    sprite: 21, narration: 'media/stream0_tl21.mp3',
  },
  'shared-alg001-l02-p012': {
    source: '70f8d48112f4d602f0ac728a9241fc9583fb39432ec63b1077488f09b429b714',
    data: 'e9fb7edd4a67b16a07ed1568c839565c5542cdb7e6f476c333a4de2c569d0e7d',
    sprite: 42, narration: 'media/stream0_tl42.mp3',
  },
  'shared-alg001-l02-p017': {
    source: '3d80e357e4f160a36ae986b39a9bf1f26bc57e627b6dc3a4b1fa80f4804445b1',
    data: '2792c3094e5afddab66785271e759c41da6010d45da0ae0c2a28584889c3f710',
    sprite: 21, narration: 'media/stream0_tl21.mp3',
  },
  'shared-alg001-l02-p018': {
    source: 'cbf32607d15687ae625fe8e6ca408a26a5e4ed9e1717238670d175409bf06d8e',
    data: '2ad45f838ae64608f6c496c859dfa1b70ce69a590429c66f1d60b93918ea9983',
    sprite: 49, narration: 'media/stream0_tl49.mp3',
  },
  'shared-alg001-l02-p019': {
    source: '104158f2eeae0dd284fbd81394275bcc88be886b86c04867860aa6c39aee1b62',
    data: 'afeaa5e0aae3842019852738cbefc9a86466348e85b9cb61a875c87f94e20b15',
    sprite: 59,
  },
  'shared-alg001-l02-p020': {
    source: '9233a8b8a943b8946741eecf7f6eaa6ffbafd1f074d94fed826ea33796fa1e50',
    data: 'b5efc5abafc0a41ed9b241538b174b4747d81418819f78586472722851824534',
    sprite: 44, narration: 'media/stream2_tl44.mp3',
  },
  'shared-alg001-l02-p022': {
    source: 'f4a3c6f05d7e43bc0278b92285a4fb46fe9ea5a041b65b43fc93b73c4632ee57',
    data: '6cc8229085b6d2e87d5779147ec74c5f1885a7eca84177c5092f57c2061d5f40',
    sprite: 51, narration: 'media/stream0_tl51.mp3',
  },
  'shared-alg001-l02-p026': {
    source: '5f799ab24a35125da182e32832bae393e121e776bd1302e9599b6bf02592beed',
    data: 'ca7c06f81050a0a645b81faa2e854aa56577b693d2fb81581cd8fbffa4fcb599',
    sprite: 61, narration: 'media/stream0_tl61.mp3',
  },
  'shared-alg001-l02-p030': {
    source: 'd2c7b49371aa49a5554f8eccd04d5222b019d451c0878d1d10346cdda249d618',
    data: '7cf1a75e4e635c328af0283fc6ab49fc31efea6b0d0d09909f9c1cefd6be331e',
    sprite: 188,
    practice: {
      hold: 113, buttons: [179, 179, 180, 179], right: [87, 74, 53, 27], wrong: [148, 115, 129],
      en: "Group the two y² terms and the two x terms.",
      es: "Agrupa los términos con y² y los términos con x.",
    },
  },
  'shared-alg001-l02-p036': {
    source: 'ac18141b72b2816cc7d2f75f5bb620679d13bca46f67dd5f9511e9962ae84d67',
    data: 'a51cf0d93c476f00da0371013129f127518fe18da50f357d7a1524286ae92bae',
    sprite: 31, narration: 'media/stream0_tl31.mp3',
  },
  'shared-alg001-l02-p037': {
    source: 'a5d060577f20c6ac872dd8405998022275ad648124039abeeae4d2a09369381c',
    data: 'a6768380245cd811cb02862f2e11bcbcfba16672706871c16e734fd99ed23e8b',
    sprite: 16, narration: 'media/stream0_tl16.mp3',
  },
  'shared-alg001-l02-p038': {
    source: '61bc5e952321bed5f354dd9fd5d3d90cfabe7590830735a8f7daf2eff068815e',
    data: '16bd2006f1d9a6b643a57282c3050743bb9b96cc8d8690890a4acffbab82983c',
    sprite: 76,
  },
  'shared-alg001-l02-p040': {
    source: '59d64d70e23219c4064e8ac30ee3fddc92c31df06b1545a980d64a71c5c9dfbe',
    data: 'd11768e9d1f150f33570c32e3241852aec514606e7ea1c39a5dc3e84c008b66f',
    sprite: 386, narration: 'media/stream9_tl386.mp3',
  },
  'shared-alg001-l02-p041': {
    source: '47fdf4fbd521a69b27da9eea39e56f70cad64a7167cf6c3375cfae3687009461',
    data: '507abfe697005b407c2974799ee274db807360cf242e738bf7dc5e05e07b454a',
    sprite: 398, narration: 'media/stream9_tl398.mp3',
  },
  'shared-alg001-l02-p048': {
    source: 'bf7041c0e16c2c053913e2c6d551ea9c8ec83a4a09fc0f0354fc98a65686eea6',
    data: '9e55449481a35770058b06b8ed945fd43f8a16fae7660ecb82f0b5ed872cc152',
    sprite: 166,
  },
  'shared-alg001-l03-p004': {
    source: '9db78f7c7fbd3c4b56d66f8938fa7ee494924916554a26b143738b84fe065ec6',
    data: 'a1d557dafc1959e4f439fa51b5937e51b3d24823794342bc429fdda1c420f538',
    sprite: 74,
  },
  'shared-alg001-l03-p006': {
    source: '505132e55399b78dc4617d7d9499ddd5365596f71b6cb78b1335ffcf4947a183',
    data: '437cbf5e16353a175219abff7c6f08507dc78e9b6709eb3f69642d64d6eb8f9a',
    sprite: 51, narration: 'media/stream0_tl51.mp3',
  },
  'shared-alg001-l03-p017': {
    source: '8efe8d632f322a9bd373d70760336681152eb43145a364fe707c5c8e7b89c210',
    data: '96b4fbe7e650a736ab1f9e5594eada2feffffad7ba5610e24f95005b834f2484',
    sprite: 36, narration: 'media/stream0_tl36.mp3',
  },
  'shared-alg001-l03-p026': {
    source: 'f6fb78df8fc3b3cf907b0f67492fdd0ae32c9938e5bb8765c58100d5b65ef7f8',
    data: '62d603092a6126b90b4d3a2f45de406c2e704bb6eedaef0eeb5c355839c33060',
    sprite: 194, narration: 'media/stream7_tl194.mp3',
    practice: {
      hold: 392, buttons: [70, 71, 72, 73], right: [108, 133, 87, 121], wrong: [165, 178, 193],
      en: "Start at 100 and subtract three for each move.",
      es: "Empieza en 100 y resta tres por cada bajada.",
    },
  },
  'shared-alg001-l03-p027': {
    source: '9c43df22ea6440a54783c91aedec3b4f41f7dbcb5dc0463bb02b7e1b7e036191',
    data: 'd8d3cda4ee673ecbf24b9ff9c3b367eb5acafac7a3bc4dc43b325ef0492d0001',
    sprite: 235, narration: 'media/stream7_tl235.mp3',
    practice: {
      hold: 321, buttons: [72, 73, 74, 75], right: [133, 174, 101, 166], wrong: [216, 230, 202],
      en: "At n = 0 the expression must give 7.",
      es: "Si n = 0, la expresión debe dar 7.",
    },
  },
  'shared-alg001-l03-p028': {
    source: 'c272776056bf8dacdc32deb1465f635af7cbae7994eda4b3db02259207089046',
    data: 'dbd386d2c909671daaddf055828f41b52390590a907bcaa30464e0aeb87c2ca3',
    sprite: 228, narration: 'media/stream7_tl228.mp3',
    practice: {
      hold: 267, buttons: [71, 72, 73, 74], right: [199, 215, 227, 174], wrong: [146, 100, 115],
      en: "The first stop is 97. Take ten steps of three floors from 100.",
      es: "El primer piso es el 97. Desde el 100 baja diez veces tres pisos.",
    },
  },
  'shared-alg001-l03-p036': {
    source: 'c88a7af6c6dd5f67e356ebf8949e2a303f8642d9d5dd4a01a9b72f09833b3069',
    data: 'ba31c48aa9ffd071a54d6b1c4d977bff0f1d0541f9c0719954ab1636ad506d98',
    sprite: 170,
    practice: {
      hold: 187, buttons: [44, 45, 46, 47], right: [82, 107, 61, 95], wrong: [138, 151, 166],
      en: "Check all four pairs. Each gallon gives 30 miles.",
      es: "Prueba los cuatro pares. Cada galón rinde 30 millas.",
    },
  },
  'shared-alg001-l04-p007': {
    source: '0d444940f9b5492744347ddb7ed8794e1a099d8ba2239f8ef4a996afd9d35df1',
    data: '4e9c18b696618a35de89215655ff930c72a10a1d2dff6c68f90c066baa61e6da',
    sprite: 59, narration: 'media/stream3_tl59.mp3',
  },
  'shared-alg001-l04-p011': {
    source: '9ae70799dc3355a612c98addc7cc047efae18e637d933f3931bc3272d15fa4d7',
    data: 'e8ba1df566ea761530316e1c68e208d1084dc3359d9a19a30c03dc8724e2d835',
    sprite: 193,
    practice: {
      hold: 202, buttons: [22, 23, 24], right: [120, 137, 149, 163], wrong: [95, 80, 49],
      en: "Check x = 1. A function cannot give it two outputs, 1 and −1.",
      es: "Revisa x = 1. Una función no puede darle dos salidas, 1 y −1.",
    },
  },
  'shared-alg001-l04-p013': {
    source: '2eef9dc7ca8803411980de9a87c7a1ebd7f9d90b45adf013f823ddc7468d697b',
    data: 'b8e8934d0716313d951b0c4467198ca711cfe379b79f8a86110f18905405b07c',
    sprite: 37,
  },
  'shared-alg001-l04-p014': {
    source: '7cd7e7d311f04712fdaabc41f73fc720f75347e25a96a5f174885a99f9b9a3ed',
    data: 'b00233c4fbf4091c2dc849622c9325c200877cfc8718c0b0115c18b8895cffce',
    sprite: 45, narration: 'media/stream0_tl45.mp3',
  },
  'shared-alg001-l04-p018': {
    source: '4973929cb6728fdf73b55350c544450b6372af21b1afb53d8af95fc007ee8c39',
    data: 'cf68b01f7a1d67b3bf54837b01a106636a067d7914b4fe83fdd912a812b9dea4',
    sprite: 74, narration: 'media/stream0_tl74.mp3',
  },
  'shared-alg001-l04-p022': {
    source: '231426819d8e4542ec767b37a26d4334cd20525d0968251dafc4c11af95fef10',
    data: '7c69f03e696409910a1524ea1635b3b14862194eff20c0feca8f64cc218040f6',
    sprite: 161, narration: 'media/stream4_tl161.mp3',
  },
  'shared-alg001-l04-p025': {
    source: 'a8c25499c4c6f009c2737e3e2378c28bb2738c1cf1d578ae91c84c5ca956973a',
    data: '01921e5603c7d3eabc7cfe7c8a508a0761a2e92814e81b104eb29e696c536f76',
    sprite: 58, narration: 'media/stream0_tl58.mp3',
  },
  'shared-alg001-l04-p026': {
    source: '5387d0cebea49924e79ffece922db5e9ed74713deba98698a86ff0b6c938d7f6',
    data: '903a753ddd9a2a09ffc96bcdc510765a32fcf19ac42f48fd8a1c7df3d89842fd',
    sprite: 53,
  },
  'shared-alg001-l04-p033': {
    source: 'ee39ce21c12fe4a52c34b52ea5e10a195fd60a30366c1739c061c05ba51e272f',
    data: '697138fd16c271956e8dee3f512646074621dcee79beb4c96c1cce8d54f935e3',
    sprite: 67, narration: 'media/stream0_tl67.mp3',
  },
  'shared-alg001-l04-p035': {
    source: 'f0ebc6be0cecfc3c0bc0c5f4da6201cfa1d3eb93178f8a02dd9db369ecd9d95d',
    data: 'e861a2321d929ee2dc1a084558ac00e15f55a6230220d06840f696c436ff58fc',
    sprite: 51, narration: 'media/stream0_tl51.mp3',
  },
  'shared-alg001-l04-p042': {
    source: 'e1930423d507117c58c1834424655541046f53096e1fafb0388714e373ea58df',
    data: 'a331ea21e7baee4c2e4f409db1039043ff7ffdc78ffc53263809d3d1010c91df',
    sprite: 341,
  },
  'shared-alg001-l04-p043': {
    source: 'eede119de9b12550cc9b1ea42d2f0aba52715b6196936b263c3d9d4eb3da2310',
    data: '4d7d945557bf75f0a26d101bf15c4730f87ffffb56a4d7325fc902f11ae0b712',
    sprite: 306,
  },
  'shared-alg001-l05-p021': {
    source: '9a92504643fd8d88a6f60d4520695bc0a23f857fdef631b1afff04bf18c4fa92',
    data: '80a23c4d0fc9d82e3a314f01bd93411d3999fdb41723a3164bec8907b0a45231',
    sprite: 37, narration: 'media/stream0_tl37.mp3',
  },
  'shared-alg001-l05-p022': {
    source: 'e4d7801616d71304a0347d171c192085c6f3baa6f301090960e33bc4b1b4145c',
    data: '1a3961d4b4a529377dbeefede6fac754981eb7ff96ea99d03988f3ab189c9587',
    sprite: 36, narration: 'media/stream0_tl36.mp3',
  },
  'shared-alg001-l05-p023': {
    source: '45a55bad0925fa9ba7f0929308d7a741d1b8d6fbec035e7dc885080f014c04e5',
    data: '4eb23c605803d46a4b3939ef6197d5ddcaf7eb723cedfdd8d88f8e0c07215367',
    sprite: 38, narration: 'media/stream0_tl38.mp3',
  },
  'shared-alg001-l05-p024': {
    source: 'a742bd1cb6ae1d670ec5d52c58343f8ab66570706ab0f16e6dfd24910f00f340',
    data: '7ece20642c57e622b3d4481115dad42c90e8201bf23d5ccad13e0adc784e599f',
    sprite: 53,
  },
  'shared-alg001-l05-p025': {
    source: '8db52f0d04051aff11c53339a1bcb702df4fe6d3b45b3efe2b10047731ded238',
    data: '1345034bafdfe274c317b041e698f88f34811e8165ee5dbea175b27a3f978bf6',
    sprite: 39, narration: 'media/stream0_tl39.mp3',
  },
  'shared-alg001-l05-p036': {
    source: '35a0a72275ce55bcd71396fa684323f520f2a7d12b5992d60ff6403de87e5a31',
    data: '1b7e86c18f0159787a127f1c4597e6c1250fff148cf7c2044422d5e31afa62e7',
    sprite: 47, narration: 'media/stream0_tl47.mp3',
  },
  'shared-alg001-l05-p037': {
    source: '98d5972501b04dbfba37f0e08f70195a7dd7eaca41495bfc8ed077fecbecf0b2',
    data: 'dcc3d1bf6ce1e39824b8e54f971f5b844f517dec7929da11c587e8752a2023ec',
    sprite: 220, narration: 'media/stream8_tl220.mp3',
    practice: {
      hold: 65, buttons: [28, 29, 30, 31], right: [84, 100, 112, 59], wrong: [184, 138, 153],
      en: "Look for a variable raised to a fractional power.",
      es: "Busca una variable con exponente fraccionario.",
    },
  },
  'shared-alg001-l05-p043': {
    source: 'c983cd883165891fab344df566b364e8895c2f70aa8ab0e4e45fcdada5aae1d0',
    data: '7e5377bb95afec0ff7334fa820861d800c16494292aeb9e238e17adc18077d58',
    sprite: 219, narration: 'media/stream8_tl219.mp3',
    practice: {
      hold: 223, buttons: [33, 34, 33, 33], right: [87, 103, 115, 62], wrong: [187, 141, 156],
      en: "Add the flag counts and the sticker counts separately.",
      es: "Suma por separado las banderas y las calcomanías.",
    },
  },
  'shared-alg001-l05-p061': {
    source: '36337035d4149b19b5112595e65e1df5c458f2946f4d3cee90305f3200c414ef',
    data: 'ba06fa250cedbf7717378c8170a56210467eabd7831885d5021bdeafd7f8b557',
    sprite: 277,
    practice: {
      hold: 949, buttons: [245, 246, 246, 246], right: [97, 76, 62, 36], wrong: [129, 115, 140],
      en: "Count the shirts and the pairs of pants separately.",
      es: "Cuenta las camisas y los pares de pantalones por separado.",
    },
  },
  'shared-alg001-l06-p016': {
    source: '2fdeba5b4dcfcfe7d1b575ab30d76a98fca802d6be670a679a54378f32aa4ae9',
    data: '4f3d5280f3d54d22bf37b82c199d8cfabfe3cd41d683ada528ba8ce220971a67',
    sprite: 139, narration: 'media/stream0_tl139.mp3',
  },
  'shared-alg001-l06-p021': {
    source: '4e87aacf4c5f749f559817dc2c0ec8b023fba75652217b9ce2543728e06eb5eb',
    data: '51082db12c87aaf98212016756295173e96622114ede5aeb1e5635a62279eb6f',
    sprite: 43, narration: 'media/stream0_tl43.mp3',
  },
  'shared-alg001-l06-p024': {
    source: 'e36c6c293f1e620f82fa84d57a1b91fd0a977d24d365772126f87333ce359d05',
    data: '4bdce93214a0b39e2240b41671d88c0960e792eaf6ca0f270530f53bf72a8625',
    sprite: 208, narration: 'media/stream7_tl208.mp3',
    practice: {
      hold: 154, buttonNumbers: [2, 3, 4, 5], buttons: [197, 198, 199, 198], right: [155, 196, 123, 188], wrong: [69, 83, 97],
      en: "Use braces and list all the outputs.",
      es: "Usa llaves y escribe todas las salidas.",
    },
  },
  'shared-alg001-l06-p031': {
    source: 'e0ab7279035ee362a5131807f8e6d7d683afb390f9dd627f9924b7a51f550a79',
    data: '72a42a3552c27666fe128d4f79eae68be0c42d63c89ecaa510eab0a951eed97c',
    sprite: 363, narration: 'media/stream7_tl363.mp3',
  },
  'shared-alg001-l06-p036': {
    source: '3ff7aa1bbacf3414b2b02836f4797866d0e92b29635507f54ccd8d9f5a0fb4d1',
    data: '36cf1acd26c357af8585de3162531f8be0bb5434fe7c202e3bfa4ace82612796',
    sprite: 60, narration: 'media/stream0_tl60.mp3',
  },
  'shared-alg001-l06-p050': {
    source: '4353f9cbd7e60043baa8f59c7f5193fcd930778ace4b918ab56f2953f306937e',
    data: '0645439bcf001102dd1d98d84b42458629357f10588794c402c6a7ad2d1813ec',
    sprite: 489,
  },
  'shared-alg001-l07-p008': {
    source: '6b26f8a39c2a9c3eb0029184d6498c11ccd43d8b17bf0ed008b62195ca12116a',
    data: '9779b13ce4be2281b6865f4ee5d7f1ce63b49e96f67c9f2bafee1f157d398a35',
    sprite: 35, narration: 'media/stream0_tl35.mp3',
  },
  'shared-alg001-l07-p012': {
    source: '30b591d2d071f4d7f7a3a28261fee113988b389016dad452ff3d8885634f32c7',
    data: '0f0a7c53d9f944b8dfa8d2b82a711f83c0b234bbda28906258a25eefd6ffa467',
    sprite: 93, narration: 'media/stream1_tl93.mp3',
  },
  'shared-alg001-l07-p014': {
    source: '5f6a19f56cf61ea1c95750a945cf489db718249ef18ae2e4d4200f80c3cbfe1f',
    data: 'ee4e1e1bdb0bc533739b15862be1732825344e7f9ef063b888ab1c9c4294d444',
    sprite: 78, narration: 'media/stream1_tl78.mp3',
  },
  'shared-alg001-l07-p024': {
    source: '8a4bb273b85b6201c110f8fb6e913c384d6a616117f5109a087464e55d29ef25',
    data: '81235a1315f860a0602056a21e1837d865101a40a0addc4b9b9f5436675e2bd6',
    sprite: 62, narration: 'media/stream0_tl62.mp3',
  },
  'shared-alg001-l07-p025': {
    source: 'cd8ab48d768b345cc941e47d0a63aa849e741c4a50057751b3c7beeaf5e3a750',
    data: '1464bf9f24c9d4ec4848910eb94a0b08dc6ef634ef682b5b97b7d40afe63204b',
    sprite: 16, narration: 'media/stream0_tl16.mp3',
  },
  'shared-alg001-l07-p026': {
    source: '998c3bb767051aa29116b1c31bbd4e721e06b8d19c25804cb55f29cd5b69a4e4',
    data: '3460fa4124bf92209e724ea0a4959cacd7f5188b8795ca548e2a90a0b5d1d736',
    sprite: 180, narration: 'media/stream7_tl180.mp3',
    practice: {
      hold: 253, buttons: [30, 31, 30, 30], right: [90, 123, 102, 65], wrong: [148, 176, 162],
      en: "Use the signed coefficient of x in y = mx + b.",
      es: "Usa el coeficiente de x con su signo en y = mx + b.",
    },
  },
  'shared-alg001-l07-p030': {
    source: '0b3bba51fe0955760bd6a25d7ea24bc5c8449771ad2dd48e37bec365fe49bed0',
    data: 'ed2f55be405dac4801f236b9e7170c4aa8b25d2cd557ebdafd9a2dc794ee7b3b',
    sprite: 312,
    practice: {
      hold: 368, buttons: [49, 50, 49, 49], right: [135, 82, 151, 172], wrong: [250, 229, 198],
      en: "Use miles for the change in distance and hours for elapsed time.",
      es: "Usa millas para la distancia y horas para el tiempo.",
    },
  },
  'shared-alg001-l07-p031': {
    source: '04805530a88d903095f6fc87df14ad31df8508ad258b68ef34664183da2f12d7',
    data: '0fc6a5d0942731671357e0d8e351f20d621b3b754b74fe03a6780e014a5feece',
    sprite: 164, narration: 'media/stream7_tl164.mp3',
    practice: {
      hold: 420, buttons: [35, 34, 33, 34], right: [81, 93, 106, 69], wrong: [131, 144, 159],
      en: "Use $0.50 per pair and subtract the $25 fee once.",
      es: "Usa $0.50 por par y resta la tarifa de $25 una vez.",
    },
  },
  'shared-alg001-l07-p040': {
    source: '3ff16361b9a680ba8515a41fbd7df6d653ab2a38be56ec0b14ed82060a36656e',
    data: '6f634380edea5409e74adccc9e69db3cffa02cdda29f9c9c7bd594efb4417ad1',
    sprite: 335, narration: 'media/stream8_tl335.mp3',
  },
  'shared-alg001-l07-p043': {
    source: 'cf10fe6958ff249ba5f81711be5058e8a7fbf038d59b2eeca9a1ceca83516c40',
    data: 'beaead33ccaf67a035a4890e77b52e7eeb317d0d76e3f6a58b8048a5d8cf43cd',
    sprite: 407,
  },
  'shared-alg001-l07-p045': {
    source: '62984c65ea912623750311c47605c90e3718574163e16792b0e84d4641f34ce3',
    data: 'ad3811a5ff34b2685b2a7c85e21663c667bc44ca4ead79108857051f62bf10a0',
    sprite: 407, narration: 'media/stream8_tl407.mp3',
  },
  'shared-alg001-l07-p046': {
    source: 'fa315ff75fe7ddc63a2cd2f8d72266f7834b64ca210a96fb38bf0e415f31b336',
    data: '3c09d68f58ac154e3b262fbd76bc982797fc9ed2b69befcfcd902b04d77cdaca',
    sprite: 288, narration: 'media/stream10_tl288.mp3',
  },
  'shared-alg001-l07-p047': {
    source: 'af333a2fa1fd36cf497bca538d5d871b3ec92b57207b769e6ceb71d5bcafe407',
    data: 'b67464b70b9aefcec5b732228a308c1d2cf6e46942e496031a5c13d7334d33e1',
    sprite: 447, narration: 'media/stream8_tl447.mp3',
  },
  'shared-alg001-l07-p052': {
    source: 'ec2a84931df2f7280466e0dac5cbe6c9e636b6700a35696bacb03baf5a4a905d',
    data: '03140b23d96d95e657aeff9d88afe7a80c02c929da3fad1ca17e7e598f201692',
    sprite: 303,
  },
  'shared-alg001-l07-p059': {
    source: 'd3c4c53183ec01287d275beeaf9389581447f6a8ab14cff5d9cb90b54958fdd7',
    data: '59d63f135799e2994653fdfe1f76ed8da7830562a4925423e2466ea67f52faf9',
    sprite: 312,
    practice: {
      hold: 761, buttons: [268, 269, 269, 269], right: [55, 88, 38, 67], wrong: [100, 112, 140],
      en: "Find the graph with a constant slope.",
      es: "Busca la gráfica de pendiente constante.",
    },
  },
  'shared-alg001-l07-p060': {
    source: '36599ca00572b46566cf458735e668505875d24f8df46d311c3eaa253d9f65e8',
    data: 'f5e0449bdf891ff65793fd59945f4c47c62b17ab72a5a3b9dc7990abc01c30b6',
    sprite: 358,
    practice: {
      hold: 1012, buttons: [305, 306, 306, 306], right: [120, 61, 133, 95], wrong: [147, 176, 158],
      en: "Use the change in dollars divided by the change in weeks.",
      es: "Divide el cambio en dólares entre el cambio en semanas.",
    },
  },
  'shared-alg001-l08-p007': {
    source: '2107a9d834a270ba279b26f23b53bf68efcf8fd6d5807d123206296553c5e2b6',
    data: '72bcee76327cbc4c867bb380049493917507cc671852478333980c654960539f',
    sprite: 206,
    practice: {
      hold: 101, buttons: [56, 56, 56, 57], right: [82, 99, 111, 125], wrong: [197, 182, 151],
      en: "Which graph is a straight line?",
      es: "¿Qué gráfica es una recta?",
    },
  },
  'shared-alg001-l08-p013': {
    source: '01564a19d900d3244302b7d58e8b06a2c6b5664ceac469937693008fd79ab12b',
    data: '0768777122bb25b1a7f8fa71e7ddfe650a194b2c83f87ae80dd472fd9c57f654',
    sprite: 223, narration: 'media/stream1_tl223.mp3',
  },
  'shared-alg001-l08-p014': {
    source: '7272413d6a2aef903ac2df6778172ef5448bde2bae73e9fc227a70e5ce354e15',
    data: 'f6e2300d308cd42cb3cfdfa9206f651545a07b094c15445769f09ebbbdc1a2f2',
    sprite: 69,
  },
  'shared-alg001-l08-p015': {
    source: '93206e2e86bfd294bc875fa0aaf235c1e6bf3a99281d669a25f20a4deebe07fb',
    data: '715d2f92a95b8ff0883c97fe447f408d2d9d3b7045404893065343984cf2f79f',
    sprite: 66,
  },
  'shared-alg001-l08-p020': {
    source: '167c3af616bdbeefd6464b857bb80d4b77331de1601f4b720eb78f3837a14261',
    data: '2736bf1488758d1348a92003e323fb0ca5eafdb314e46343fee5660ff92b2e2d',
    sprite: 186, narration: 'media/stream7_tl186.mp3',
    practice: {
      hold: 49, buttons: [181, 182, 181, 181], right: [82, 123, 50, 115], wrong: [165, 180, 151],
      en: "Look for first powers without a product of variables.",
      es: "Busca variables de primer grado sin multiplicarlas entre sí.",
    },
  },
  'shared-alg001-l08-p021': {
    source: 'be06177c83ef9ca4878c7179b8127fa2dd13c10ac32a17f4d8b1236ea42a7fbb',
    data: '2d97c0ba00e8d07b233b6025ff90f867e453174f42e8bd3982915f2b4e3572aa',
    sprite: 70, narration: 'media/stream0_tl70.mp3',
  },
  'shared-alg001-l08-p030': {
    source: '48f2bab3490d63b5d8ad8cd98a3a9c519a4d6e8e72e4d5a1d8aa766703a8e308',
    data: '0d5bbae3d6a102a135932eb2c3841d5e841195530f32f2d07a99f6ef3ec72355',
    sprite: 368,
  },
  'shared-alg001-l08-p031': {
    source: '96913c5902aeab760099d82a327188223134e62eb7ab5f3e6c541cd036722997',
    data: '25d33c9c5a2ab6abc22172ea4ef9284734a9f396f2c9c2748fbd5c05a3898e4d',
    sprite: 362, narration: 'media/stream8_tl362.mp3',
  },
  'shared-alg001-l08-p032': {
    source: '28475439842ddcc74c30d6ed05da7a450c4eb125370de487ead6b1ca740ca5f3',
    data: '2ee03a461a00157ab6cdc98d4afc7fd94ba2f3852aa84cbf0014e0dca2925c57',
    sprite: 332, narration: 'media/stream8_tl332.mp3',
  },
  'shared-alg001-l08-p038': {
    source: 'e77e92b6cd1cebd8b330ab853a377bf7913b7c3911acc195ceb929150deaff0b',
    data: 'ff61c6103244e70826f085d37588eb1af3193b33f99cfaac432ee37b2717f27a',
    sprite: 585, narration: 'media/stream11_tl585.mp3',
  },
  'shared-alg001-l08-p039': {
    source: 'e2dfeb8fe33b52d11c3a4bffcc0d23b69077aea2b95b06812c7b2985cb2f1566',
    data: '32d4e005703f2ab17de02ba8923b400fc510bb773aa6e1c93f9ce99c42ca538f',
    sprite: 308, narration: 'media/stream8_tl308.mp3',
  },
  'shared-alg001-l08-p047': {
    source: '805ce1d4ffc602b347c172618009e69fabac57cd776d1d32ded46c89bc67945c',
    data: 'a364669efe844e3fff1cc84498af2dabb5fd64672ed70ce5fa15c3990c8c3b80',
    sprite: 337,
    practice: {
      hold: 774, buttons: [303, 304, 304, 304], right: [84, 100, 59, 112], wrong: [164, 124, 136],
      en: "The line falls 4 units for a run of 5 to the right.",
      es: "La recta baja 4 unidades al avanzar 5 a la derecha.",
    },
  },
  'shared-alg001-l09-p012': {
    source: 'a45c6ec1adf9d5341f65024188959fa7b7a99d7c9a189866b629c61df9c3f437',
    data: 'df1d93945846799fc15e3a8ee976818bb27a7dc6da7669460f62f52ed8471c52',
    sprite: 78, narration: 'media/stream2_tl78.mp3',
  },
  'shared-alg001-l09-p038': {
    source: '453e9b535c6b349e8ed94598e8db555339d67dc15ac4b89042a117379761112a',
    data: '583f000e5355cbfbdaf0f44c136916c2f32f69ff7892049a781cb422f50d236a',
    sprite: 329,
    practice: {
      hold: 917, buttons: [297, 298, 298, 298], right: [239, 181, 252, 215], wrong: [266, 295, 277],
      en: "The right side equals 5. Which value of M makes 10/M equal 5?",
      es: "El lado derecho vale 5. ¿Qué valor de M hace que 10/M sea 5?",
    },
  },
  'shared-alg001-l10-p003': {
    source: 'e6e742e9510f832093bb667b4835b2c7d8f426d9103c640cf8764c7f17ceca7f',
    data: 'cc1d7c80a1729317a0dc73f90b2231fa793bee92af27516d54d252cbc787f60d',
    sprite: 100, narration: 'media/stream0_tl100.mp3',
  },
  'shared-alg001-l10-p004': {
    source: '5ac9be9459e12bdc6552d53a66b67ceb645633d2fe57522639a043d28180f5b2',
    data: '1ed8654b715a25b41fa936f5b4e743709f2099187ca70f43ffc6ee3917086ac4',
    sprite: 60, narration: 'media/stream0_tl60.mp3',
  },
  'shared-alg001-l10-p007': {
    source: '64acc290ff3b6b496b65ae54e6889bc180c1235e33e91ca9bfe07d8b8d1536cc',
    data: '3e6a981eeb12d8937fa9b87c8d8366a55187e40d2d435124df015f0a78c3c973',
    sprite: 29, narration: 'media/stream0_tl29.mp3',
  },
  'shared-alg001-l10-p008': {
    source: '4667eb527f9f4c19613996ecc39a85ecbe2ff4c2f9bb22b4939a7aaf979ca27e',
    data: '0cc3d55b967da41ac731b0468109ea86861622cdfd48daf039d1f80584c75ea3',
    sprite: 26, narration: 'media/stream0_tl26.mp3',
  },
  'shared-alg001-l10-p009': {
    source: '007cff808bfe76aac13817b87a2825b931928dd497d1edbe7506b486530f718d',
    data: 'f217eb9dc3198dd6c860969b737dd3d3b7f41de4e9662011b15e1e03c3519a8f',
    sprite: 41, narration: 'media/stream3_tl41.mp3',
  },
  'shared-alg001-l10-p010': {
    source: 'baddba404e44406493811efb6f1e39dec63b9b862fc3080ec35326f5c0604672',
    data: 'b342e050a7a4e9f4a72ea2889dccd608d981f3d417e1f2431c6b8b1fa23c2c94',
    sprite: 35, narration: 'media/stream0_tl35.mp3',
  },
  'shared-alg001-l10-p012': {
    source: '96000779406aadee2e7c5d35486d8164d5c840c25f2464773e9f674a6ed14dd9',
    data: '181f85ef8ebf4a9a4a4e43e1442ad309c7b134f079777602039686c3188bccf8',
    sprite: 35, narration: 'media/stream0_tl35.mp3',
  },
  'shared-alg001-l10-p013': {
    source: '9a1bee15b8e92884224e3d302cc0fa7bad70f24b30391701fd1fe7f3f8faaf95',
    data: '9c7aaf55114c4d1a999c9226f39c9018d7a6621505d13e854e60d7282feac143',
    sprite: 342, narration: 'media/stream8_tl342.mp3',
    practice: {
      hold: 108, buttons: [171, 171, 170, 171], right: [197, 229, 262, 270], wrong: [296, 310, 324],
      en: "The base is y in both factors. Add 4 and 5.",
      es: "En ambos factores la base es y. Suma 4 y 5.",
    },
  },
  'shared-alg001-l10-p014': {
    source: '40c7efed188d5bc698c3efed6b683432d90113270b518a7d2efbb4990e6fcf96',
    data: '3c0bca1b08bd0641a03b442376fd1f69f0e807c4811b9fb4ba9bb7d67c5f8876',
    sprite: 26, narration: 'media/stream0_tl26.mp3',
  },
  'shared-alg001-l10-p015': {
    source: '4a32f9dfd7fa80267bdf2a98ca0cec8b82f6f283b323898f87d9ed5a6e2560ac',
    data: 'c41828df5a6a6c860ce58abb124d28c549ae4ef18dfb4d0e7d0c2e113adcf246',
    sprite: 42, narration: 'media/stream0_tl42.mp3',
  },
  'shared-alg001-l10-p016': {
    source: '2087a1e13a1d95319486defd45029e4aabc48701e8a042948d42b416d1740a7f',
    data: '22ad04742edc39cb6f6dd74e29a5fe1f2da3d1e71f0ae58c22857f7e76612578',
    sprite: 403, narration: 'media/stream9_tl403.mp3',
  },
  'shared-alg001-l10-p017': {
    source: 'b816f92923f63c918c15e4d42a21c09349cd0e16487a6656b308106fac32cb04',
    data: '7c9246b1a87b6744f220bf41de6ae810338aa42c9d8880c721706103ad2d9e17',
    sprite: 23, narration: 'media/stream0_tl23.mp3',
  },
  'shared-alg001-l10-p018': {
    source: 'faddda358c8e7c5d98d69a0353535b494b96e4ab9670d60a6d6906f6ba3cc3f7',
    data: '0b8f7e566c50f249b54d514ed607a1455639fc50f83e8602d089b6223fe64057',
    sprite: 24, narration: 'media/stream0_tl24.mp3',
  },
  'shared-alg001-l10-p019': {
    source: '8f49f89a5c293e14210352e9bd0bce5875c36b0c004a29cbde3c21da3ffc2080',
    data: '48733be041bc89be627cf562d9f464cbfbb9ea070530d5f5126d8d6a0ff2e457',
    sprite: 27, narration: 'media/stream0_tl27.mp3',
  },
  'shared-alg001-l10-p022': {
    source: 'c19ea8e19c55c111459d06b5a2dc79b20e9681b87e209f76cc86277e9a5d9da4',
    data: '3c2d1e0b7d4e496c57f4c82753a3a064d4948a041033bfbc2ff1a9327d2b4949',
    sprite: 32, narration: 'media/stream0_tl32.mp3',
  },
  'shared-alg001-l10-p023': {
    source: '5659b160fc15b2d000dac39577268e7f94f15d9c7c3cd19390401be750409e3d',
    data: 'b619cd4e5fe8633df3468a5b87ede15f78d8931c882fd12ee58d6b7b7fe8d6ea',
    sprite: 67, narration: 'media/stream0_tl67.mp3',
  },
  'shared-alg001-l10-p025': {
    source: '69f39a2fda537f016021c011be6b68fd3aab731e20dc262b9d662eacb457f8c8',
    data: '7726f72df8d855f226897a52a92b48670fd5c7aa535ce6323ad798fcde206ce3',
    sprite: 24, narration: 'media/stream0_tl24.mp3',
  },
  'shared-alg001-l10-p027': {
    source: '323903b62e46c2b4cbf23fc327b385fd251315b5aede480aca49ffd652ba005f',
    data: '11acbd94c2f49dfeae529c4c74bd7b153e99f0438865588b11b03e54369d218d',
    sprite: 229, narration: 'media/stream7_tl229.mp3',
    practice: {
      hold: 157, buttons: [55, 55, 56, 55], right: [84, 109, 125, 137], wrong: [163, 178, 209],
      en: "Both powers have base y. Add the exponents.",
      es: "Ambas potencias tienen base y. Suma los exponentes.",
    },
  },
  'shared-alg001-l10-p028': {
    source: '0531a4ed5a06db607672093290e04a52b6d3de304a9a48ba2f9928d979b50e9f',
    data: '307ad68bd22e4d50ee148a8213056c542d9cce0220f4a51cdfdd16f11bf926cb',
    sprite: 29, narration: 'media/stream0_tl29.mp3',
  },
  'shared-alg001-l10-p029': {
    source: '164df81c59a785074823bc144aafdb2137aa8efe4f9258b97f02b9aa27427bf8',
    data: '67098cf1e632e72d6e6c0d4c95d3064979dd0044157c3ce8a34c8a4b83736bbb',
    sprite: 36, narration: 'media/stream0_tl36.mp3',
  },
  'shared-alg001-l10-p030': {
    source: 'cbb38a675e929b9035993f964f9f970c99ed808cc088a7cf1d888de89cd92170',
    data: '6207eb69649184cc3705e836ad7e794300d05196bd884a575010c93fdc5b3c02',
    sprite: 199, narration: 'media/stream7_tl199.mp3',
    practice: {
      hold: 166, buttons: [58, 58, 57, 58], right: [72, 93, 106, 131], wrong: [163, 178, 191],
      en: "Subtract the entire denominator exponent, including its sign.",
      es: "Resta todo el exponente del denominador con su signo.",
    },
  },
  'shared-alg001-l10-p031': {
    source: '986bb3a747e26a606b94ed8e7f4324025d10598943f21e64c9d8d52439bc7512',
    data: '3b6906c4447457ce54c1a49df9cf1adb0fb3ef881f1cd415522bf9652f76429d',
    sprite: 25, narration: 'media/stream0_tl25.mp3',
  },
  'shared-alg001-l10-p032': {
    source: '27dbd0a637db109545142b0ffcc5e02ff73ebe6e5db55bcc963fd17ac11c2b49',
    data: 'abc0bf0d9de7df7b302daada8196ba098cb10cd49cf06cc4ca02c78cfb0b3db7',
    sprite: 54, narration: 'media/stream0_tl54.mp3',
  },
  'shared-alg001-l10-p033': {
    source: 'b9ef85a3278392d1d3034e837f6d3b6f6138e925e55475e9169377d267df1a7b',
    data: '703162fc763a31f5586e69aa12ae4b2af2bd8320088c711c7ed0f23ea71fd6fb',
    sprite: 248, narration: 'media/stream7_tl248.mp3',
    practice: {
      hold: 95, buttons: [75, 76, 75, 75], right: [102, 134, 167, 175], wrong: [201, 215, 229],
      en: "Multiply one third by two, or add one third twice.",
      es: "Multiplica un tercio por dos o suma un tercio dos veces.",
    },
  },
  'shared-alg001-l10-p035': {
    source: '91e8c7f8b92738bc081b83ca31c02164f536ebcba59d1e4b0b3c55955769bc1f',
    data: '260ae7d1ccc763a7bf3a50b6c5303674699356d5a9319d07eeaf1dbe01d4643d',
    sprite: 349,
  },
  'shared-alg001-l10-p037': {
    source: 'fde38d8d750abf86e63fc2f4d7250278c22c26a82300c18a09d4dcfffc083ff7',
    data: 'd355a7bcd1e0efdde9dca3e9020f1244d5cde574321e5cecfa6a5c3f30276ad5',
    sprite: 361,
  },
  'shared-alg001-l10-p038': {
    source: '0943a7a1629ec0ef6b933e0bfa556fda2856285a39d0760a94faa73521dd57a1',
    data: '863298caac7f9b34efe37d9b1251c2eae4c4ae53069fbe462b35a938458a3655',
    sprite: 125, narration: 'media/stream2_tl125.mp3',
  },
  'shared-alg001-l10-p039': {
    source: '03983557fe893c11e0c67565f64baff951f3b3a6789a1af6bb6e9d7f0b917cbc',
    data: '8d834603cf641a92514133822f5f191c1524ba470eb3b6d40317940d2005a22e',
    sprite: 365, narration: 'media/stream8_tl365.mp3',
  },
  'shared-alg001-l10-p040': {
    source: 'afc0af56b244a225a3a78b07f4d3a3de871313642841050f8ac0b4b2b7174a29',
    data: 'f02146672675a2aaef8af3c8e97fd4a620754cb7394bb3a74eaf84e56d2e6d94',
    sprite: 365, narration: 'media/stream8_tl365.mp3',
  },
  'shared-alg001-l10-p042': {
    source: 'a8a21b9a2e12d717e2a1baedc1743ac9ed78bb9825074833eeddda1640f2e585',
    data: 'b7290868a4a2f6ee6cb47659ad7ac068832bdaeaa203921b00f27dc33c1e784e',
    sprite: 230,
  },
  'shared-alg001-l10-p049': {
    source: 'db7800feff5965e960fbf8c2a59088bc77a4fdba079e0dd762ad342fd8fa3ab5',
    data: '5b77d26c6cfcfa1dac0acd1cce498b816fe4766dd83dd8b107a747c780c02931',
    sprite: 322, narration: 'media/stream8_tl322.mp3',
    practice: {
      hold: 893, buttons: [284, 285, 285, 285], right: [86, 102, 61, 114], wrong: [282, 242, 254],
      en: "Multiply the coefficients. For x, use 3 + 4 − 2.",
      es: "Multiplica los coeficientes. Para x, usa 3 + 4 − 2.",
    },
  },
  'shared-alg001-l10-p050': {
    source: 'cf303ce069827a3c4e0b7c3a574415cc4c761169ea4701d80dc6340e0c4b37b6',
    data: 'd2e4add1c779a267d4558e3fbc7e6ad9e3edbc92a276b77fb770edef3da4dc13',
    sprite: 310, narration: 'media/stream8_tl310.mp3',
    practice: {
      hold: 733, buttons: [269, 269, 268, 269], right: [223, 202, 188, 162], wrong: [255, 241, 266],
      en: "Square each factor in the numerator, then subtract the denominator exponents.",
      es: "Eleva cada factor del numerador al cuadrado. Luego resta los exponentes del denominador.",
    },
  },
  'shared-alg001-l11-p007': {
    source: '9880866bb3f5b6add5bdbe5ea7b8509a6ae01ee6ff573c3eff3b2211f5b814e5',
    data: 'd7cc1dd49f6b2ef6055a3fc675f4b4d6d3495903626377f58b1a80d3617163e6',
    sprite: 51, narration: 'media/stream0_tl51.mp3',
  },
  'shared-alg001-l11-p008': {
    source: '5875c3606fdc2e8c110ee5b3bbd24140d83dd76e5df15e7aacfc80fdaf9240e3',
    data: 'b6e6b7a84f53a67fb8c6c359a3e5d0b83cd186793ca6c416979b1079f29a851b',
    sprite: 176,
    practice: {
      hold: 68, buttons: [171, 170, 171], right: [131, 139, 153, 166], wrong: [99, 85, 64],
      en: "Look between the open endpoints. Is either endpoint included?",
      es: "Observa el intervalo entre los círculos abiertos. ¿Incluye los extremos?",
    },
  },
  'shared-alg001-l11-p013': {
    source: '993e638328b1d5109b2d0855b03e32ab3ace81bbac28df80ce66daec9aaf0374',
    data: '7f7dcfdb74548ba044a9411d6b458f7eb87a25048591a76edb1bca7af2dc32b3',
    sprite: 19, narration: 'media/stream0_tl19.mp3',
  },
  'shared-alg001-l11-p015': {
    source: '5680e278b78c0df22baa81ff950638732c7ac731b7c3caa823e9a937baffc059',
    data: '598f442c163319108947a4e2ba2b2847ef1beb16f1801e6b4419e7ecaaa6d373',
    sprite: 117,
  },
  'shared-alg001-l11-p023': {
    source: 'aa54994646e02d3e80fd650f5e9e71cde61b48e9f3981d71c72069f72b43f19b',
    data: 'ed94509ada57bfe5c71df4d1231efc72d236930a0a551f57f7b6c1b230bee1f2',
    sprite: 59, narration: 'media/stream0_tl59.mp3',
  },
  'shared-alg001-l11-p024': {
    source: '9f6ef6b23238789d42978dcbb5a8307480288b0af02ce58653284b18b53170fc',
    data: 'f929fb720e90ab10ddf938695790131834f0c6c0e8f4b2d5880375e958e45005',
    sprite: 44, narration: 'media/stream0_tl44.mp3',
  },
  'shared-alg001-l11-p027': {
    source: 'fca648195f2eb81ed8bce7ec86baa03c764e60e2c12bb76e3d3d79c85bc2ba74',
    data: 'e9706a7afbd95f9adb3c820885b0c91210142cbe0ac8bac35e2cbb3e7d0b647c',
    sprite: 230,
  },
  'shared-alg001-l11-p029': {
    source: '863cc41d0308cacbb4b0657f8034a7ec3a1f148abf5651d619ddfc1fcfc41bf8',
    data: '71e34b14a6fca5efe77d7b45ad91e12d01dae7d629507c79eac8df3eb47a890d',
    sprite: 242,
  },
  'shared-alg001-l11-p030': {
    source: '619232660ad85c779fc4e50d0d8245275ed3a791d09f5cb560b479c5fbfc8a37',
    data: '9954e7a3b9a6e13d254790fec9c6f63f26d96a35317ea84318f891b0dee0f03f',
    sprite: 236,
  },
  'shared-alg001-l11-p031': {
    source: '2dc3eca3d8241ebde8dd4a7233d816a7e8b32ddb07d098ab25874f9b82b712d8',
    data: '586b5ffd8d6fc23ebbd45e561220e1f625cb2b7afd8f00a3e9c576ff405a1f6a',
    sprite: 230,
  },
  'shared-alg001-l11-p041': {
    source: '3bfac12aec4982064c1041ce296c185299f7fc0247b46144f1144a10ab812e6c',
    data: 'a9e20992855ea39006dd6d38e4ee55c4ed0b70b780f5fdbd40952e9aded90071',
    sprite: 338,
    practice: {
      hold: 884, buttons: [298, 299, 299, 299], right: [253, 216, 240, 182], wrong: [278, 267, 296],
      en: "Subtract 25, then divide both sides by −5 and reverse the sign.",
      es: "Resta 25. Divide ambos lados entre −5 e invierte el signo.",
    },
  },
  'shared-alg001-l11-p042': {
    source: '58b8366ea544632a77d1903b7f5a654ddf91311ef9a8dfcca9a7ca8528f6669e',
    data: '2e91a14c88ea508e50c3bb8791012cb5faef390a60f724c249dde1e7438206e0',
    sprite: 303, narration: 'media/stream8_tl303.mp3',
    practice: {
      hold: 982, buttons: [271, 272, 272, 272], right: [256, 198, 269, 232], wrong: [148, 166, 137],
      en: "Check both bounds. The gain may be zero or as much as 10%.",
      es: "Revisa ambos límites. El aumento puede ser de 0% a 10%.",
    },
  },
  'shared-alg001-l12-p002': {
    source: '15e67732b739f0194087ded0748c2d23f9871363ed33388807c351f2aad6fb62',
    data: '5f5971a68a4cb6ae56885de265144033743ce6e9e7f2e87ed6034902da3f96e1',
    sprite: 454, narration: 'media/stream0_tl454.mp3',
  },
  'shared-alg001-l12-p003': {
    source: '384f7e8e269768063d8e6ca410350ccbd5c321596fd6f55d68903cc1b6d2bccb',
    data: '71ffd683e29aff8aeccca0e0d41b9366756edda03a5a9819fb19c66d36e54d3d',
    sprite: 164, narration: 'media/stream0_tl164.mp3',
  },
  'shared-alg001-l12-p004': {
    source: '4d7aa78bd955aa52d476f31548c97135da989daf9d106986ff06a954c6d8b334',
    data: '05b2f5a1b0b8ba6fabc1c3b264dab1607d08911b11a932712edccc29188fcaf1',
    sprite: 90, narration: 'media/stream0_tl90.mp3',
  },
  'shared-alg001-l12-p029': {
    source: '4e68aed432b54d367114ced5d355c9f6c9f44f266c9c05f90990dc226234e878',
    data: 'c130fc3a08072a08de9c6f010358813413fb595761395348b5c26f0e7290c193',
    sprite: 93,
  },
  'shared-alg001-l12-p033': {
    source: 'd2c41ac63a19d1491e2640faefcd999011fa52107dc26ee6dbf3082081753d54',
    data: '337f8f8d80a8438297bc13e90d206e223d4ae2aaf42025b1d96a5340d5e69088',
    sprite: 317,
  },
  'shared-alg001-l12-p035': {
    source: 'f5a7f2468be9e2db5b27611a39cb8ab1883f800caadeab4dcc4b8d141aca1a40',
    data: '4a5433c06ab136047c213936b50619b627977fdbd1b7244a46c9fb1543d5cf4b',
    sprite: 191,
  },
  'shared-alg001-l12-p038': {
    source: '282bc9dcee2a227312fb2e6b046e22c6f2ec88855affb438a7fb3907707cbb69',
    data: 'da798b3a7f1410af761020e848f9bb12cded47db51d70985c740a339faca7c3d',
    sprite: 250,
  },
  'shared-alg001-l12-p042': {
    source: '8c4561316978122f93f124d7f9dc4a944809110cf03960d88103995a44836b94',
    data: 'cc68c1f16c00f7c3b0655cdf3660e80aec69b8f4ed01af0c2488ddc580255868',
    sprite: 563,
  },
  'shared-alg001-l12-p049': {
    source: '3470c221845466b09fcbdb0619c759bc59bf5b8ecafd898ffc5848f897e84813',
    data: '7518fb1580d2c4a4b181face494b0634d2516bae4c4fc2e3782e257d9620cd69',
    sprite: 385,
    practice: {
      hold: 780, buttons: [316, 317, 317, 317], right: [301, 243, 314, 277], wrong: [193, 211, 182],
      en: "Test (1, 3) by substituting x = 1.",
      es: "Prueba (1, 3) sustituyendo x por 1.",
    },
  },
  'shared-dat001-l01-p004': {
    source: 'efef359e74f49f4c31264908bed06c7660db1ee4e4a87d40452a14cc932e1ba1',
    data: '786a3591c001c480a932deb4cfb571b98bfba74bc453ad7e09c91b191dc0bf85',
    sprite: 324, narration: 'media/stream0_tl324.mp3',
  },
  'shared-dat001-l01-p017': {
    source: 'f2bc155e7fd9263771751d8a3f1cf2edb7ebe34f642cb1386e0a441cf6b9319c',
    data: '0373b76746221265dd6858543d3717159f0833d2bde44a062c82ae9af1a166de',
    sprite: 44, narration: 'media/stream0_tl44.mp3',
  },
  'shared-dat001-l01-p030': {
    source: 'b71d18b706650f19775c56da3dc4a3cec9a1755b3aae235ff52337f4b2c73ad8',
    data: '1ea9487376cadc7b10bd7ce47ddc8eb6df82fbc75b6368f5b44cecdd39025af6',
    sprite: 193, narration: 'media/stream7_tl193.mp3',
    practice: {
      hold: 202, buttons: [20, 21], right: [191, 118, 183, 150], wrong: [92, 46, 61],
      en: "The survey goes to the nearest classes. Think about how they were selected.",
      es: "Se encuesta a las clases más cercanas. Piensa en cómo se eligieron.",
    },
  },
  'shared-dat001-l01-p044': {
    source: 'b0a45f2b1bd463e3992bdb5b54a0678d59ef42d3f6a5d49c2cc6a959efa00272',
    data: '6397d6460cbdd23759121674937413f6aca5c5ff8d81443daf513980d05599c5',
    sprite: 293,
    practice: {
      hold: 64, buttons: [66, 68, 67, 69], right: [216, 232, 278, 258], wrong: [136, 150, 163],
      en: "Look for the shortest bar, then read its years.",
      es: "Busca la barra más corta y lee sus años.",
    },
  },
  'shared-dat001-l01-p045': {
    source: 'f0d7955faf19d90f0bdc8de56c6df9667587fe57fe15797869466f1387c20499',
    data: '1d20ab24d7bf0e3ed0706f52c0e58346b691c4e63000247d928fad1543ee50e2',
    sprite: 390,
    practice: {
      hold: 58, buttons: [106, 105, 107, 104], right: [309, 244, 345, 317], wrong: [187, 172, 218],
      en: "Find the tallest bar, then read its years.",
      es: "Busca la barra más alta y lee sus años.",
    },
  },
  'shared-dat001-l01-p046': {
    source: '7ad8d9da3bc20ace17a6de306418d290cbdc315d1b9fd2e5b76588e22d7f4bf4',
    data: '6ca6d3d8dffcc8954297e61a2edaeed2f769cdf56eb75e572d719ac7465c8007',
    sprite: 538, narration: 'media/stream4_tl538.mp3',
  },
  'shared-dat001-l01-p052': {
    source: 'e85c3372613ea3adf99d9e04bdf2cee8816f7451ac5f1cc0a1ae4a442ee23b96',
    data: 'fb4fe3efb234a79ab44bd63963d1762b27b83160e7f6caf2758b925a96e58915',
    sprite: 352, narration: 'media/stream7_tl352.mp3',
    practice: {
      hold: 745, buttons: [283, 283, 284, 283], right: [240, 281, 208, 273], wrong: [160, 171, 182],
      en: "Compare all five years with the table. Check both axes.",
      es: "Compara los cinco años con la tabla. Revisa ambos ejes.",
    },
  },
  'shared-dat001-l02-p010': {
    source: '54546760d9e3a9a1c7014793cd8ec33cafc4bb979dbc5258acbab9068d688354',
    data: '1d7f6164cda38e27eb644b11708c59fe22b42a9ddc288162ad867e17bf5d7c83',
    sprite: 94,
  },
  'shared-dat001-l02-p024': {
    source: 'f2336e78344fc652eb42f78eef6f02e80405da0fe672ffba1d6d67c790ecfb41',
    data: '12b1f06e27260d2a28b2018c14e463d05a72cb6895fbcb9b88c5c3690a5d718d',
    sprite: 47, narration: 'media/stream0_tl47.mp3',
  },
  'shared-dat001-l02-p027': {
    source: '07ca24c5a7ad7b537190b3cb124ca75cabe778d37e19faa1f081baff1338bce0',
    data: 'ab4e6410101413b8f21c2c0dd8c0cbaa9930a5e92660b0b8e09a75589bd6e97a',
    sprite: 62, narration: 'media/stream0_tl62.mp3',
  },
  'shared-dat001-l02-p028': {
    source: 'a7497f7a7b570776cc9907ae8feb5a20669c6db774991b9933c2551684e36a97',
    data: '319d2e0c549f27eb9a1f5da741c347f14a923376cfe11e3d9f05b574e20aa201',
    sprite: 96, narration: 'media/stream0_tl96.mp3',
  },
  'shared-dat001-l02-p031': {
    source: '2892ce2415e347f19389ea18e2b74e7739f2bc362774f432d15b47e3052978fb',
    data: '2fe071d237a85242bef9d28d45432a1fcfd18dbe0c374ef5e30ad6894b1e609f',
    sprite: 117, narration: 'media/stream0_tl117.mp3',
  },
  'shared-dat001-l02-p036': {
    source: '79f633735ad424c35d3fecbe74e2cf6490479e9ca46ac6af7c0fe06f7ae90505',
    data: 'd98201a24cb7d1eebac9cee1e183dee45eda4f772b57ef7454a2919f5afda2f1',
    sprite: 285, narration: 'media/stream10_tl285.mp3',
    practice: {
      hold: 62, buttons: [56, 56, 56, 57], right: [248, 234, 181, 281], wrong: [153, 107, 122],
      en: "Read the tens and ones. Which correct example is shown in the plot?",
      es: "Lee las decenas y unidades. ¿Qué ejemplo correcto aparece en el diagrama?",
    },
  },
  'shared-dat001-l02-p037': {
    source: '9371f09ef7791d2d73cb1161e63e8967a416f584eafa353143a57cba33a0ecdd',
    data: '876391b61cc9c0c1c5a4642e1a64bea1c990d4359f8835ca5cffdab93404330e',
    sprite: 301,
    practice: {
      hold: 106, buttons: [49, 50, 51, 52, 52], right: [283, 189, 299, 230], wrong: [118, 104, 131],
      en: "Look for the row with the most scores.",
      es: "Busca la fila con más calificaciones.",
    },
  },
  'shared-dat001-l02-p039': {
    source: '3098dba89d7ce4e9d8611022ecbc8ef772a9f16ae8c5daf25c7ecc62e1d822bc',
    data: 'cd009dfaefd92c77c54ac31e8efe24e9bf68bcc33d2e6e008076043a2c821047',
    sprite: 385,
    practice: {
      hold: 61, buttons: [53, 54, 54, 54], right: [368, 274, 384, 315], wrong: [189, 203, 216],
      en: "Look at the overall upward trend of the points.",
      es: "Observa la tendencia general ascendente de los puntos.",
    },
  },
  'shared-dat001-l02-p040': {
    source: '9a6458843bf78267413685448026aa84f299372897b85ab2cb65027f7a5d5624',
    data: '720bb27d2aa13ad363313f8c7635c6ed9d14a3c08cea91b0250f6f5deffff606',
    sprite: 348,
    practice: {
      hold: 63, buttons: [40, 41, 40, 40], right: [273, 289, 336, 315], wrong: [189, 174, 220],
      en: "Look at the overall downward trend of the points.",
      es: "Observa la tendencia general descendente de los puntos.",
    },
  },
  'shared-dat001-l02-p041': {
    source: 'ca8f447dfc7f054bdbb58e033f7581dbf50ec34cc003701d71bc3c24278a2c28',
    data: 'ea0da3532caf8ba1cdcd42ed4e17b0d452b4aa012358a27b5e8b72baefae324a',
    sprite: 372,
    practice: {
      hold: 68, buttons: [40, 40, 40, 41], right: [294, 229, 330, 302], wrong: [203, 176, 190],
      en: "Is there a clear upward or downward trend?",
      es: "¿Hay una tendencia clara a subir o a bajar?",
    },
  },
  'shared-dat001-l02-p050': {
    source: '01988af6892014ae7a4db5a1c02570ebb3537ff455a77a3e1e8c536d3dc7ef4b',
    data: '4030d92a70cbf4e549a13008553b03ca8f87ff90e00de19279e25879ec7e44ed',
    sprite: 312,
    practice: {
      hold: 747, buttons: [273, 273, 274, 275], right: [257, 271, 199, 225], wrong: [142, 154, 182],
      en: "Check every score and the stem-and-leaf key.",
      es: "Comprueba cada dato y la clave del diagrama de tallo y hojas.",
    },
  },
  'shared-dat001-l03-p002': {
    source: '732652da141a718a752c81d9e70b18f47ecd9e344f24db242f4e7ebf0c3e3dcf',
    data: '84abea98feaf8a88b7c9ab798cd1b3645f3dd216a5011740599885fcf5333412',
    sprite: 384,
  },
  'shared-dat001-l03-p003': {
    source: '78c0c868e5ab987bf3183bae0b6f765ef8ea7a5a26282b4fe03ade60552ba6a1',
    data: 'b2c569d4d52e20636b79be56d7e105abc0a1009151092aea58e35601173162be',
    sprite: 291,
  },
  'shared-dat001-l03-p004': {
    source: '8a283b24913b94e9d12fdc49754582988175328a9cca3ade7ced3af1f2c5c11c',
    data: 'b0a521193038270d95a581dff412c3a79792953f5530e64cf9b076df2dc08a7d',
    sprite: 274,
  },
  'shared-dat001-l03-p024': {
    source: '6a6c4afdf1ecbf27c4a34d4fa754941c412f094a37abf2ae810a2f3cd95b4b69',
    data: '71eda8c98091f4f58326e42b0f9c34dbf390d476b293b5258a068c8f778591de',
    sprite: 40,
  },
  'shared-dat001-l03-p042': {
    source: '4cceea096eac8e4f00c97db6959134077c286aeace707ff48ffeda8f58364144',
    data: '7ea36cad61c3cda79cf1f0c94e2d31e14ece922af1f4c6b73dbfb122c933ef62',
    sprite: 50,
  },
  'shared-dat001-l03-p044': {
    source: 'f9fa378dae32f2e88abab12d898cf5b1dabbb83f0653b95436103dd65a4ee6ff',
    data: '99db24008b0f634a8326dbb103be4563bad83ae1640d630775584736cc0e6c4c',
    sprite: 214,
  },
  'shared-dat001-l03-p046': {
    source: '9bb9eff7dd9dfc7a4970d463de8130f28b243eb045b114393ebe47b5dbce07eb',
    data: '99d164c91639c33f9cb75751b0e8638e548de181fb5ab2c97fe10a8dddbdd1bc',
    sprite: 238,
    practice: {
      hold: 49, buttons: [56, 57, 58, 59], right: [158, 211, 199, 183], wrong: [130, 84, 99],
      en: "Find the sum, divide by seven and round only the final result.",
      es: "Suma, divide entre siete y redondea solo el resultado final.",
    },
  },
  'shared-dat001-l03-p053': {
    source: '3a8dafcbc29a924aeb439dc3727091fbd6d89a3d71019381d41e71b255af89e4',
    data: 'b3676e0ffa0c7f53538d63b2692b5e1ff59e87d68d788d969da4c6e6cec8efb1',
    sprite: 233,
  },
  'shared-dat001-l03-p061': {
    source: '5bd343fdfe5bca7066ce63706119f587f03ab8c9716a11832a605d52d1878781',
    data: 'a5b6222a14abc9a906c0749bed14a83ddd2c67fb26e80bd0f0b5f9993fd6fb48',
    sprite: 264, narration: 'media/stream7_tl264.mp3',
    practice: {
      hold: 794, buttons: [107, 108, 107, 107], right: [225, 204, 190, 164], wrong: [140, 126, 151],
      en: "Compare the four amounts in dollars.",
      es: "Compara los cuatro importes en dólares.",
    },
  },
  'shared-dat001-l04-p005': {
    source: '80b6e3cec7a0398d3e4e44e1812bc4c53c8f31a073483b2a5f69687d70a81108',
    data: '8a3c97c2fd4e432afb72aa4b5d68825f2d974a3051bace85f4baa6c17c2e572f',
    sprite: 223,
    practice: {
      hold: 157, buttonNumbers: [2, 4], buttons: [203, 204], right: [193, 128, 201, 160], wrong: [102, 89, 75],
      en: "Compare the temperatures from January through July.",
      es: "Compara las temperaturas de enero a julio.",
    },
  },
  'shared-dat001-l04-p028': {
    source: '351d8ca7b8654502e3bb3136852e55e1c614ccf34877d7cff135633ef1ca4f53',
    data: '881ff8d22fbe44148c52ea3373e2394170fdd2c8648bf05ee6d8a52680172020',
    sprite: 236,
  },
  'shared-dat001-l04-p029': {
    source: '2b0835aba117a64d008ed2c4717699eef59c1241ab0a0300436d0f31be26084e',
    data: '86c4f22446cfb6811ed37c5ad9ac98396ca51976cc98007c351d37334a3837c5',
    sprite: 530,
  },
  'shared-dat001-l05-p010': {
    source: '7a80fea0b5e2c93f1e620271bb8cfcccba61bcd2b9288dad7612573bdd2c84f5',
    data: '06b95dc94ce17e5483fa9eabd79b0ec6b9c0196e2522568816264588e1272b25',
    sprite: 63, narration: 'media/stream0_tl63.mp3',
  },
  'shared-dat001-l05-p011': {
    source: '579e353e8dd3a5eb4eb1ed80aac4b745773aa3529b4cb804ea71eb3fa8a8d942',
    data: 'c48479dd609488085644d6ab9e48fef0d122dd69b7e19e8fbb76eed55f5a8b2b',
    sprite: 173, narration: 'media/stream7_tl173.mp3',
    practice: {
      hold: 78, buttons: [24, 24, 24, 23], right: [159, 112, 172, 145], wrong: [52, 86, 66],
      en: "List each possible color once.",
      es: "Escribe cada color posible una sola vez.",
    },
  },
  'shared-dat001-l05-p013': {
    source: 'f99be36cb07f4794a9de137c5af4bc7c8bddc94fd37decf6280394af0e02e6d2',
    data: 'ab3668347f77e3db422c6b114269e9d6af87fbf8040d928b9d21afcbcc5b9fa8',
    sprite: 24, narration: 'media/stream0_tl24.mp3',
  },
  'shared-dat001-l05-p015': {
    source: '4b229421ae06d40a181f9b6b2347f05869f783917e6b73a146366aca4888c9d5',
    data: '065abc057b37a73c152f78a57342a4eb546c1d0d393ae984879c643b0c58b4c9',
    sprite: 35, narration: 'media/stream0_tl35.mp3',
  },
  'shared-dat001-l05-p018': {
    source: '504b8fdcc7c2af0a3f3349fb7d1ab09686e3e3f6839e258f12fd6ee92265d632',
    data: '830ff02c66fb46a979723175cf571ded9defacba8845c0f8703f569f70d63698',
    sprite: 42, narration: 'media/stream2_tl42.mp3',
  },
  'shared-dat001-l05-p024': {
    source: '5cd62e61209370d4af0f2110eed4e50b7cd9b0a369ec4dd291d76b636c841a02',
    data: '163c8dfac283bd56402f731d9f5879f837c35d9030013c90ea1c35598b8d305e',
    sprite: 195, narration: 'media/stream7_tl195.mp3',
    practice: {
      hold: 64, buttons: [59, 58, 59], right: [188, 128, 168, 156], wrong: [89, 102, 116],
      en: "A fair coin gives heads and tails equal chances.",
      es: "En una moneda equilibrada, cara y cruz tienen la misma probabilidad.",
    },
  },
  'shared-dat001-l05-p025': {
    source: '109f818e21b3c8e036e5210a761e690e3f44b4c854f0e9d5493da07a5b8514e0',
    data: 'dec14056146ae6d12e7e7d4905d172330b5f529262169bbf03c66882aee42f70',
    sprite: 63, narration: 'media/stream0_tl63.mp3',
  },
  'shared-dat001-l05-p026': {
    source: '7c9f10691084ed9fe7c58f121586a8a23c32573ebf935b7db423abeabff4e1d1',
    data: '191d9acac48a9499ea7c7b288c5790711b9ddcf81b5ceee3632a9830ce3efdb1',
    sprite: 30, narration: 'media/stream0_tl30.mp3',
  },
  'shared-dat001-l05-p028': {
    source: 'ed744df06f9639ed16d4a797f13feee5219def9b1a355cf0dd4a167700e999cb',
    data: '807f107cef8a99ef168394930878b67719c9f8690cf3339937445ade66e5e266',
    sprite: 73, narration: 'media/stream0_tl73.mp3',
  },
  'shared-dat001-l05-p029': {
    source: '9691aec726e451e3ccea2bf8a1d6c6f14cc2bfb12cfb6f6e61847bffc71fecc7',
    data: '37e1543daf7f8d50fc6d1cf28333f3b5b7646cc507d74348bef4d55e87ed1f26',
    sprite: 26,
  },
  'shared-dat001-l05-p032': {
    source: '43a1bf3c99ecbaab174d423a9724e303ccc366539f511d6622f82774b8326675',
    data: 'ddb0b8f353bc6d617cf2f10e3cdc9f9185686f5b433a21ee876d11362e5ea60a',
    sprite: 193, narration: 'media/stream7_tl193.mp3',
    practice: {
      hold: 93, buttons: [21, 22, 22], right: [141, 179, 116, 158], wrong: [50, 84, 64],
      en: "Count the sections that are neither red nor green.",
      es: "Cuenta las secciones que no son ni rojas ni verdes.",
    },
  },
  'shared-dat001-l05-p036': {
    source: 'f1a999352b07967ea6604343f76c136247ab5db923aa9193355e1d04c47d36c5',
    data: '0171f309b838ed2a8e3202cec82b49f724cfcd534a4259cc70a800ba9a1fca2b',
    sprite: 119,
  },
  'shared-dat001-l05-p040': {
    source: '0945d41f55d2c0746ccd4e7d820983f3eea2c49bf9c54e1f6174f5ee33d420f6',
    data: '3699c83ae57717be4ca0df8d55a95f98def044da9a4a49d3975469ef16426252',
    sprite: 315,
  },
  'shared-dat001-l05-p044': {
    source: 'cdf7b2e0e3eff5853cd8a549a50f5c2bea8a9fd4bbf6e8433459ed58c8c309db',
    data: 'fdd6cb12e53691077268c934b3dfdef9c6563754cadda983da8279018fba9db8',
    sprite: 220,
    practice: {
      hold: 59, buttons: [34, 35, 36, 37], right: [216, 159, 195, 167], wrong: [127, 76, 107],
      en: "Check that each face from 1 through 6 is present and no other value is listed.",
      es: "Comprueba que aparezcan las seis caras del 1 al 6 y ningún valor más.",
    },
  },
  'shared-dat001-l05-p045': {
    source: 'a7ed3b065e562adbd620612f5171f8e4f640618718e2bd93cce3c0a71becca19',
    data: 'c1c175faceec136a07ab8e742ec3aba10aee9d38e1a5df617dbaea76cf3e9d73',
    sprite: 288,
  },
  'shared-dat001-l05-p049': {
    source: '60868a947b1ae35d2144113f4664938dfec7ac002cc5ee94077bc09e6c22ff50',
    data: '5b83a0451519912fe4f03aacd52904c0be7685535d7e60d4ff984cb8dbe109ae',
    sprite: 219, narration: 'media/stream7_tl219.mp3',
    practice: {
      hold: 175, buttons: [36, 37, 38, 39], right: [199, 143, 179, 151], wrong: [111, 100, 88],
      en: "Either the joker or the ace can come first. Then you need the other card.",
      es: "Puede salir primero el comodín o el as. Después debe salir la otra carta.",
    },
  },
  'shared-dat001-l05-p050': {
    source: '9721b942aabaf608d00f6c94be2986818e0271f35c7da8975dce0306620f8da6',
    data: 'c0506b51604d302dac2b67c00b91ce86b10225e4615e784f4e3847c6eaedcf27',
    sprite: 213, narration: 'media/stream7_tl213.mp3',
    practice: {
      hold: 305, buttons: [37, 38, 39, 40], right: [193, 137, 173, 145], wrong: [105, 94, 82],
      en: "Each draw has probability 0.75. Multiply the three probabilities.",
      es: "Cada selección tiene probabilidad 0.75. Multiplica las tres probabilidades.",
    },
  },
  'shared-dat001-l05-p059': {
    source: '72ebbd2f43b0404bec6196531e64977643693bf6f737031a8a99d41a5aaf472e',
    data: '3704b291858bf5e561ab1540c75d24c5ee9a0c49665088869b61aeb9cb2cd6e3',
    sprite: 367,
    practice: {
      hold: 1041, buttons: [158, 159, 160, 161], right: [323, 265, 244, 291], wrong: [173, 185, 213],
      en: "After one girl is selected, 7 girls remain among 11 students.",
      es: "Después de elegir una chica, quedan 7 chicas entre 11 estudiantes.",
    },
  },
  'shared-dat001-l06-p010': {
    source: '83e6b9d33535059af4d916aa676147b303fc5320a8a2c7c7788c428cdf6e088f',
    data: '8315934b857789d173ea2b14d1da0030a82276113611efa41bd81ba03eb37ca8',
    sprite: 189, narration: 'media/stream7_tl189.mp3',
    practice: {
      hold: 147, buttons: [28, 27, 30, 29], right: [165, 118, 178, 151], wrong: [58, 92, 72],
      en: "Which selection gives the same result every time?",
      es: "¿Qué selección tiene el mismo resultado siempre?",
    },
  },
  'shared-dat001-l06-p016': {
    source: '9f05f1a933f990245cde13232e38c66e8c18d27ac94a3a5d84fc842bf7292a96',
    data: 'cc29d56114850e586134071368f0686c879109b10fc67f1c5fbb1ee3c06661b2',
    sprite: 101, narration: 'media/stream0_tl101.mp3',
  },
  'shared-dat001-l06-p017': {
    source: 'b773423297d9ca0db7b20933c5fae8131035a952b9ccc3402511e3cb3e5f1945',
    data: '9d21f525b291dd16d77d2ac6552ea4069599693f152f0e4da4159d3cff245f72',
    sprite: 194, narration: 'media/stream7_tl194.mp3',
    practice: {
      hold: 213, buttons: [28, 27, 29, 29], right: [148, 186, 123, 165], wrong: [57, 91, 71],
      en: "For a rare event, six times the individual probability is a close estimate.",
      es: "Para un evento poco común, seis veces la probabilidad individual da una buena estimación.",
    },
  },
  'shared-dat001-l06-p025': {
    source: '6995384a16e9060f3acc90f1c80e59526bf65984099ed8c2f039a4a9200a6058',
    data: 'f4cb3d166eb026b312712d73ae2a218433e26b6fad64960a0da2f207a6f8aafe',
    sprite: 127, narration: 'media/stream0_tl127.mp3',
  },
  'shared-dat001-l06-p026': {
    source: '40619c86491eea999332d7af39e22e5cb07e3011f13ad916e474f7578fdb540e',
    data: 'b5fd784e166323ccb4050d449f0d776e55933bab78f2afe7e711f57ffe8a2a8b',
    sprite: 284,
  },
  'shared-dat001-l06-p027': {
    source: '3c881bed82bccf48918e2f02837b03585745ed3446d56c4b7398a608f5fb7ea3',
    data: 'c1bc02dbb3d869ed7f3503e06edf5dc39e5c603c04ac98e73327cbb66c55bfb0',
    sprite: 268, narration: 'media/stream7_tl268.mp3',
    practice: {
      hold: 111, buttons: [53, 54, 55, 56], right: [187, 130, 166, 138], wrong: [254, 203, 234],
      en: "Look at the general direction of the prices. A forecast is not a guarantee.",
      es: "Observa la tendencia de los precios. Una predicción no es una garantía.",
    },
  },
  'shared-dat001-l06-p028': {
    source: '625c8dfec037a2752ef653979efb2df102fcb3ff3e731959486c38a71267b443',
    data: 'b6cf49ba6a1593d6b5a3abb9158de1fdf587139d85c285df9018f3b9c77ce20b',
    sprite: 267, narration: 'media/stream7_tl267.mp3',
    practice: {
      hold: 652, buttons: [67, 68, 69, 70], right: [257, 200, 236, 208], wrong: [168, 117, 148],
      en: "Compare .600 with .500, which means half.",
      es: "Compara .600 con .500, que equivale a la mitad.",
    },
  },
  'shared-dat001-l06-p029': {
    source: 'b17329025991dfe7dcf4b99cfd1bf76d2f80d8234e24c555f8bc00c95d272438',
    data: '4af47d64960dd764da5e032a13ae640ff53a47c695d962e52ede9ecf33056b2e',
    sprite: 217, narration: 'media/stream7_tl217.mp3',
    practice: {
      hold: 286, buttons: [39, 40, 41, 42], right: [197, 137, 177, 165], wrong: [98, 111, 125],
      en: "Divide 80 by 250 million. The probability must be less than one.",
      es: "Divide 80 entre 250 millones. La probabilidad debe ser menor que uno.",
    },
  },
  'shared-dat001-l06-p030': {
    source: '223405aefd3d44949050aee8842a368040787db21b707ec74085ad4574d6c748',
    data: '1de9b4b4c9b3acaffa7cb70b0fec03c691277e387b8b576f76b6b081259b95a7',
    sprite: 227,
    practice: {
      hold: 197, buttons: [36, 36, 37, 36], right: [193, 133, 173, 161], wrong: [94, 107, 121],
      en: "Divide the number of yellow marbles by the number of marbles in all.",
      es: "Divide las canicas amarillas entre el total de canicas.",
    },
  },
  'shared-dat001-l06-p031': {
    source: 'ea21adf039248505a1e6f9a4f4fdf97840bddf4321173bda77b08993f9b2febc',
    data: '9893538fc3ea035d336860f6e73afd06867af15bd83d84c9c4c3406a03704ced',
    sprite: 236, narration: 'media/stream7_tl236.mp3',
    practice: {
      hold: 191, buttons: [32, 33, 34, 35], right: [204, 143, 183, 171], wrong: [92, 131, 103],
      en: "Multiply the given rate by the class size.",
      es: "Multiplica la tasa dada por el tamaño de la clase.",
    },
  },
  'shared-dat001-l06-p032': {
    source: '2d59c3eedf68e386a4b8efd3716d1064cbd62109a1a13eee953f9fdc99709d0a',
    data: '888dcfc9ffef59cb3f694c81ca2668e1651377f45ff1e9a7a5732ed65d8612aa',
    sprite: 239, narration: 'media/stream7_tl239.mp3',
    practice: {
      hold: 87, buttons: [49, 50, 51, 52], right: [224, 164, 204, 192], wrong: [124, 138, 152],
      en: "Count how often 2 appeared in the 10 trials.",
      es: "Cuenta cuántas veces salió el 2 en los 10 intentos.",
    },
  },
  'shared-dat001-l06-p034': {
    source: 'b34d6e94b331e73c5ad138f0462f0b22a6b641b2abb02fe42198d5bb10b5f475',
    data: 'cf584281ee8b603618a5673aaad31ad75aa93e48f4a0aa3143433978a47f13ea',
    sprite: 317,
    practice: {
      hold: 230, buttons: [104, 105, 106, 107], right: [305, 248, 284, 256], wrong: [216, 165, 196],
      en: "Count the yellow results and divide by 10.",
      es: "Cuenta los resultados amarillos y divide entre 10.",
    },
  },
  'shared-dat001-l06-p035': {
    source: '7a443b95dabfcae800f87ea7c3220e2d299bf1aa1fb6c44a2e3adf7d5d271dc1',
    data: '981605abf1d1d99c236093692f39312cfe9dce6c3beda28b24777e0fc400b716',
    sprite: 282,
    practice: {
      hold: 202, buttons: [99, 100, 101, 102], right: [277, 217, 257, 245], wrong: [178, 191, 205],
      en: "Compare the green area with the entire fair spinner.",
      es: "Compara el área verde con la ruleta completa.",
    },
  },
  'shared-dat001-l06-p042': {
    source: '5305dbec6b6f9ae8a4f70fc799b0cdfe3cc7f1a1f06c5ff8146d9cc885476b9d',
    data: 'bb87ecb3b7f0e94c972b17a3c47234cc383ede4ec48c2254dc0562754d29f5ed',
    sprite: 391, narration: 'media/stream10_tl391.mp3',
    practice: {
      hold: 860, buttons: [164, 165, 166, 167], right: [360, 302, 281, 328], wrong: [211, 223, 251],
      en: "A trend suggests possible future values without guaranteeing them.",
      es: "Una tendencia sugiere valores futuros pero no los garantiza.",
    },
  },
  'shared-dat001-l06-p043': {
    source: '23559882887c82c03d583d613ff423747471dbb3cc6fef513794797a765f71c2',
    data: '89a30985f822e98bfc894f60a7f9b00abdc72f9168d9f97e019cdac724c2379b',
    sprite: 324, narration: 'media/stream10_tl324.mp3',
    practice: {
      hold: 892, buttons: [129, 130, 131, 132], right: [309, 251, 230, 277], wrong: [159, 171, 199],
      en: "Use the midpoint rate and round only the final estimate.",
      es: "Usa la tasa media y redondea solo la estimación final.",
    },
  },
  'shared-dat001-l06-p044': {
    source: '53c79aed93039befcda41705c5bf4160afedc25fe62ba913f226c00ea033817b',
    data: '2a15355dd79959897d639272b110e24c0c8bfc4ae04c7966f1fcf45c93deb8e0',
    sprite: 420,
    practice: {
      hold: 883, buttons: [148, 149, 150, 151], right: [389, 331, 310, 357], wrong: [239, 251, 279],
      en: "Subtract the theoretical probability from the observed proportion.",
      es: "Resta la probabilidad teórica de la proporción observada.",
    },
  },
  'shared-dat001-l07-p009': {
    source: 'a4996cbb8c3a36b9d811e79b2ea771c5b6a59359aa48e9cfdf6f5dae3df8ea24',
    data: '890738a605b54d45b8318be58e03e89c3cfae6aafb28b76a242ffa1c4ede39dc',
    sprite: 196, narration: 'media/stream7_tl196.mp3',
    practice: {
      hold: 65, buttons: [21, 20], right: [94, 47, 107, 80], wrong: [134, 168, 148],
      en: "Two dice have only one sum on a single roll.",
      es: "En un lanzamiento, los dos dados tienen una sola suma.",
    },
  },
  'shared-dat001-l07-p010': {
    source: '59f4e9650df1ed931ea88fb78c3198c62b19dd386312e8d5e277d6c2119ad20d',
    data: '257e0f0a5aa821fa6967d14d1d93db6d8dfa1591aefb9ab7e3792885f65f401e',
    sprite: 97,
  },
  'shared-dat001-l07-p011': {
    source: '3d9ca9d20c0f01bdd52bbfdda3a436b0d5107b40261be0e9abb9b96de895b51e',
    data: 'e0f235abdf8769e188ff9bfeef446fb51c2341c9c5f201e91540b8ef0ceebe14',
    sprite: 82,
  },
  'shared-dat001-l07-p017': {
    source: '938a221cc9e8b3eb63fcbfc13bb642abf43433fd2ccdc3902e1394a4ae959cfb',
    data: 'f506cce1fd42fccf56c277c5a3628f7dc79ee41718be3f1ac5e3b877402fbb13',
    sprite: 176, narration: 'media/stream7_tl176.mp3',
  },
  'shared-dat001-l07-p018': {
    source: '30aaaf325f999919a079c1d9cf2ba414e04d1ca1ab57ed5ea590603012f0afa5',
    data: 'a6324d16335c5b11e0aa865505506b0b9f313459f4c90ab68a49894f1e3793ee',
    sprite: 52,
  },
  'shared-dat001-l07-p022': {
    source: '1282675a6b884b6803e834876d07740ed1dc0d6788f64b22b04151c87ceed5d3',
    data: '00212cbf98fa358b4b306329527884ab70cec47e57f99d6c821c4771834bd13d',
    sprite: 105,
  },
  'shared-dat001-l07-p023': {
    source: '66baeaffdacacd30aab86bcf12abf1d82282fb381f18ca92581b0a798b8f37cc',
    data: 'b44233d28d1263259375af9837c0a289c13f773d2728f270036ae9a7d0fb1d4f',
    sprite: 68,
  },
  'shared-dat001-l07-p024': {
    source: 'c6a9ac65627e3b21ffb7d36e879eaec35ca136ea8e0e627144d1ff1d3005a1ab',
    data: 'dbbb014f8bc02cd14a17c2776fad90245ec2abef37f57a0e22d64fcd43b1ee4b',
    sprite: 231,
    practice: {
      hold: 264, buttons: [33, 32, 33, 33], right: [147, 184, 122, 164], wrong: [61, 79, 90],
      en: "Subtract the 25 in both groups once.",
      es: "Resta una vez los 25 estudiantes de ambos grupos.",
    },
  },
  'shared-dat001-l07-p029': {
    source: 'fce3a9bc3778982012c4094fde6c3f751d9b148831fced77bd45c3a951936306',
    data: '0c9cf64321cd29172de28ab15734223ce5d01e91557ab5d13ca966e64b5a2e80',
    sprite: 234,
    practice: {
      hold: 195, buttons: [38, 39, 40, 41], right: [228, 171, 207, 179], wrong: [139, 88, 119],
      en: "Doubles always have an even sum.",
      es: "Dos dados iguales siempre suman un número par.",
    },
  },
  'shared-dat001-l07-p033': {
    source: '28356b5f088b79f90cc429d01b816d1a2772e43dc86a7cb0862f5605b15cd218',
    data: 'ba89865ca97d3dcee0d0dce8f8ec01a2e28b8573ac218f21915e1f133945d924',
    sprite: 306,
    practice: {
      hold: 189, buttons: [45, 46, 47, 48], right: [258, 201, 237, 209], wrong: [169, 118, 149],
      en: "Every sum of 7 is already included among the odd sums.",
      es: "Toda suma de 7 ya se cuenta entre las sumas impares.",
    },
  },
  'shared-dat001-l07-p034': {
    source: 'd6fa2311acff277ec5e6313c83ae5291a3412e4dc89d66b28ce6b0ccd2fc4aba',
    data: 'cea889a87e1fd0f9f464a2931d7db68b0244b63a8c35c0d18ff6e8fb29a8a04d',
    sprite: 240,
    practice: {
      hold: 97, buttons: [36, 35, 36, 36], right: [220, 163, 199, 171], wrong: [131, 80, 111],
      en: "List the outcomes that are both odd and prime.",
      es: "Enumera los resultados que son impares y primos.",
    },
  },
  'shared-dat001-l07-p036': {
    source: 'd591f00e2c3a43631adbfc9879a13b93d15d60c812981d2abe7191d8aca27d85',
    data: '9a88deface40603f6090fc83ea39319dc20c1d3ccd9018a2c2a45001be04d91f',
    sprite: 303, narration: 'media/stream7_tl303.mp3',
    practice: {
      hold: 131, buttons: [75, 76, 76, 76], right: [291, 234, 270, 242], wrong: [202, 151, 182],
      en: "Compare each observed count with the expected average of 2.5 per color.",
      es: "Compara cada frecuencia con el promedio esperado de 2.5 por color.",
    },
  },
  'shared-dat001-l07-p037': {
    source: 'dab265de22ff34323e27a84a38ce3abc3b93e783e56839f90f4314fef8ca8832',
    data: 'c33db990ceb489bc41b8d037752bf74e7121047f9d03064e664e09e8721371d4',
    sprite: 272,
    practice: {
      hold: 120, buttons: [56, 55, 56, 56], right: [271, 214, 250, 222], wrong: [182, 131, 162],
      en: "Compare the observed proportions with 25% per color.",
      es: "Compara cada proporción observada con el 25% por color.",
    },
  },
  'shared-dat001-l07-p038': {
    source: '83222401ba555bafeeefb501c96144dce7173888da2cc851103b3bc30f96b399',
    data: '5ee45cbd6eb8136af7627ab39b67c7e4c20497e66b7eb49f82a1105703f8d4f3',
    sprite: 249, narration: 'media/stream7_tl249.mp3',
    practice: {
      hold: 117, buttons: [64, 64, 63, 64], right: [240, 183, 219, 191], wrong: [151, 100, 131],
      en: "If the trend continued, in which direction would it go?",
      es: "Si la tendencia continuara, ¿en qué dirección iría?",
    },
  },
  'shared-dat001-l07-p040': {
    source: 'c9e6f4a23b0aded3096aa72983fd06bb2677337c9cf186b0b12bf1b262b6520e',
    data: '646696a203da14a38f35ae7c1326e4e5d7357c285289677b6d191435a8d0f6c9',
    sprite: 555,
  },
  'shared-dat001-l07-p047': {
    source: '8d1e3326197f9c539926ead25d479aa4301553e0f119f0aa5d83e468f42a832d',
    data: '68de2f8b281f618c53b8712961945828be710a723422675c4669ccafbf236cf1',
    sprite: 329,
    practice: {
      hold: 901, buttons: [122, 123, 124, 125], right: [298, 240, 219, 266], wrong: [148, 160, 188],
      en: "Count each student in both groups only once.",
      es: "Cuenta una sola vez a cada estudiante que pertenece a ambos grupos.",
    },
  },
  'shared-dat001-l08-p005': {
    source: '0283e3c8619143003cf9669406dc577260e4ef0006493538ac6da4d42690d4f6',
    data: '2b2270c5b3eba93680d04123688a206be5a1120370182d759dac18ea0b09d1f9',
    sprite: 42, narration: 'media/stream0_tl42.mp3',
  },
  'shared-dat001-l08-p009': {
    source: '14db9c5ea23ce0549f80fcd81070496032ef0e6de5952b7f2c8a2aade65b0343',
    data: '562b0e72b10afde933735ebe071de3d5d0b72e33d8e9b17a21142a1e5b8a23da',
    sprite: 56, narration: 'media/stream0_tl56.mp3',
  },
  'shared-dat001-l08-p010': {
    source: '2db084c5b5dfe9e46b1e547379e7832ce2a58df582d4cbb552574b5a95156ca1',
    data: '53c99ac01dc11a90dca6b49c812b2dbf52e8936d96d87ac95db653f35af39c56',
    sprite: 210,
    practice: {
      hold: 207, buttons: [34, 33, 34, 34], right: [147, 184, 122, 164], wrong: [90, 80, 62],
      en: "Count purple sections out of five equal sections.",
      es: "Cuenta las secciones moradas entre las cinco secciones iguales.",
    },
  },
  'shared-dat001-l08-p014': {
    source: 'e565497a20a3343e8ecc4defd8af868ff026315b97e9c55a5d3dde971f81d3be',
    data: '91c5e5a685cc169c5f63ccea065a5040d7be031bb6935402c342447abe5ae4ff',
    sprite: 61,
  },
  'shared-dat001-l08-p018': {
    source: 'b86e60a603e9b63545b1855a7bc7dc545f4d7e633307c4ac8ccc9333bfcc8751',
    data: '430a22a75074f094a2df8e4e4d92516cf1fa362adcd291671fb3cc5a953cb6a6',
    sprite: 235,
  },
  'shared-dat001-l08-p024': {
    source: '05cc426f77bad0e62f6ed1c154e45bd4109c6a1de6ea9002888cbc8f1b1ec3a4',
    data: '23506979835a7856e2b03bab018a6cf83e38dd678c893d1bca01e1b48977e420',
    sprite: 304,
  },
  'shared-geo001-l01-p009': {
    source: '864a2d07d7ef1f34348754a49c03e91bc0e0b46d0249403f0ac66a70435c068c',
    data: 'c2a8aba3cbea25d0c7e70f08df7a7d56a945fa711a325e71ebb5a638901b1c93',
    sprite: 21,
  },
  'shared-geo001-l01-p011': {
    source: 'f9196f8809aa23870dc4a2274f1a3cdc0d30eb5dd2675a218cf82f2eff3bffa3',
    data: 'b8903f9a0f1e5cfb18a6e5b918c2ca3b7fbe44b70204f5130ea7a1a7565937a0',
    sprite: 137,
  },
  'shared-geo001-l01-p014': {
    source: 'b23e2da52616a15e510c951538bc1ec1842e0db06ce5f4eafd29fc6ba3a92747',
    data: '6032e5598459a47e4061b7d27155e9ea9eb6bdf8221657dc9d545b2c6c8c55de',
    sprite: 101,
  },
  'shared-geo001-l01-p016': {
    source: '7eb12b1f23f6ee11ec95dd2d1bde627ad21f73d36d295f9dde4415bd8130ac08',
    data: '20a3f93b4fd50fc8aa98ae4eab3f54026ee8ef6883844c82421a5e8179ff7e33',
    sprite: 106, narration: 'media/stream0_tl106.mp3',
  },
  'shared-geo001-l01-p019': {
    source: '1cd3926254b3e34ea7250dc8daa9ef03495dd848b3c56c78b2c0ac0b86ffb131',
    data: '51d586c6bdfb5b25954385e92d72413f91d574cee997b4ecbd219fb1ad107416',
    sprite: 153, narration: 'media/stream0_tl153.mp3',
  },
  'shared-geo001-l01-p021': {
    source: '3961d4547bba5494503268862fb8b65fbca45258a0c42b3f9fa2f1800979111e',
    data: 'e857319e2123d6ab6906e31757eedaef99eaca622f80800946c971e2088541df',
    sprite: 197,
  },
  'shared-geo001-l01-p022': {
    source: 'd946d0c5b0ad8836e55b9b6741efb336ed36c7cbbe4b1e394ab5818c593aca1f',
    data: '41b3b6015b74bd941fb9ba53c2ff6a9f2125f77168ae2273a054b7c6b58565ac',
    sprite: 150, narration: 'media/stream0_tl150.mp3',
  },
  'shared-geo001-l01-p023': {
    source: 'd5841e4d0ee83859e38346c38b3033045af6eedf631b7b282dff6e3e65936313',
    data: '924fddfde8d770ef8a8d222a7dab7aee83a3c21b6d5d2f6d4ecb07251fbf72f3',
    sprite: 168,
  },
  'shared-geo001-l01-p024': {
    source: '591d0a2cba5e67d85598a9b26e688af73cb91c87891df299246625d82ae48338',
    data: '1b720fbd7410e57c7e07b1fb9e41edd23d61f5392534e29af131bd5e3523d14f',
    sprite: 191, narration: 'media/stream0_tl191.mp3',
  },
  'shared-geo001-l01-p025': {
    source: '03369c447fcbb24bb33b8727ce051e3165419ea6041a59f4180d620336ed4bdb',
    data: '3109f22bc8bc6ab39f3b6052f79b93d1a5a1a6a5e8c14eab83872aff99aeb30a',
    sprite: 162,
  },
  'shared-geo001-l01-p026': {
    source: 'af68ee4aefc65e74b6531428c701b4fa2d4d35fda04fb0a5c5c0d8bda6a3432f',
    data: '3cdecb71e465297f0bf5b041b405e32560bc702fa76754a09053b40856af81ba',
    sprite: 158,
  },
  'shared-geo001-l01-p027': {
    source: '45c2c43a8d6a587bd403db3ad167419a558b968511fdf00f14e28da2352e75dc',
    data: 'acbd0b50397bd17dbfff75a0ffcd994c653c2361630a27522639658df0e907a1',
    sprite: 117,
  },
  'shared-geo001-l01-p028': {
    source: '5ad8fab6a172bba98cf205e734c76ba1b98fc04a93420f28fb5b46a4d2509132',
    data: 'db72857521e0d191de87708d55df4c5c66600468007764df9df0ea42554db50d',
    sprite: 107, narration: 'media/stream0_tl107.mp3',
  },
  'shared-geo001-l01-p031': {
    source: '0902cfc43070268183d25ee09f34556bc8785904b9a580303af1ca70db40019c',
    data: 'e2ae4ff015669f8c473764d36be58d4e3561fe82a7092d75de76b9f2e6a2c520',
    sprite: 127, narration: 'media/stream0_tl127.mp3',
  },
  'shared-geo001-l01-p037': {
    source: '874d22801bfad29e5c12a8d75548bc2067b8ac3fb5d00f53e82adb98c36f582f',
    data: '2d4c05b3b327505ade4a1cd1b07a6f4c3b67a4d8091c86a9260b428dd0424a5c',
    sprite: 229, narration: 'media/stream8_tl229.mp3',
    practice: {
      hold: 342, buttons: [209, 210, 211], right: [155, 208, 196, 180], wrong: [75, 60, 106],
      en: "Look for a crossing, then check for a right angle.",
      es: "Busca un cruce y fíjate si forma un ángulo recto.",
      following: [
        {
          hold: 393, buttons: [210, 220, 219, 219], right: [180, 196, 208, 155], wrong: [127, 106, 60],
          en: "Imagine extending both lines. Do they meet?",
          es: "Imagina que prolongas ambas rectas. ¿Se cortan?",
        },
        {
          hold: 514, buttons: [209, 228, 228, 210], right: [180, 208, 155, 196], wrong: [127, 106, 75],
          en: "Look for two lines that meet at a right angle.",
          es: "Busca dos rectas que se corten en ángulo recto.",
        },
      ],
    },
  },
  'shared-geo001-l01-p038': {
    source: '4652118c2e81db07ad111aed1821f1021c6c5762ea17e33f68dc8e7784d5831a',
    data: 'dfdffe5932f8603436410e662e67f566ac263adf563f9eec65ed50a1a4855224',
    sprite: 229, narration: 'media/stream8_tl229.mp3',
    practice: {
      hold: 868, buttons: [189, 192, 190, 191], right: [188, 141, 155, 175], wrong: [87, 101, 114],
      en: "Choose a pair that forms a straight angle.",
      es: "Elige un par que forme un ángulo llano.",
      following: [
        {
          hold: 1034, buttons: [215, 217, 216, 192], right: [188, 141, 155, 175], wrong: [87, 101, 114],
          en: "Look across the same intersection for the opposite angle.",
          es: "Busca el ángulo de enfrente en el mismo cruce.",
        },
      ],
    },
  },
  'shared-geo001-l01-p040': {
    source: '0a87be0ad4d84c1f1aa8c726ef71e0bc1fc693215a6ebf1eba8158df02e09509',
    data: 'ebd50f5428cc48b2646d7d71535e7ead21c18fd5e6600de5850e3b0f0b91750f',
    sprite: 44, narration: 'media/stream0_tl44.mp3',
  },
  'shared-geo001-l01-p041': {
    source: '9b0778783a45270a272880e876c2ebd8f3817407fef257631aebb5622c3a0b33',
    data: '1d2f108344ec1a9c1faa638d4df42318ebd3249b8dc1997596a94f9463215a2d',
    sprite: 215, narration: 'media/stream8_tl215.mp3',
    practice: {
      hold: 230, buttons: [44, 44, 45, 44], right: [167, 183, 142, 195], wrong: [72, 86, 99],
      en: "Find angle 6, then use corresponding angles and opposite angles.",
      es: "Halla el ángulo 6. Usa los ángulos correspondientes y los opuestos.",
    },
  },
  'shared-geo001-l01-p042': {
    source: '8f81b9d33a6f0e2cdda4537604644e74c86fcd0c5aa1788e645c1c01bfc6f9a9',
    data: '6bd4e75e82a6e6038f4efc25718c1dd440ad87c3be76368dc9db3762abf86789',
    sprite: 378,
  },
  'shared-geo001-l01-p043': {
    source: '67ecd2a5412752549d197d1a33b44cd60a8e92c3905a480d001b3cb97a9de061',
    data: '5ddb4dacf046e182ecae01f1ed7f0c9d12d6f177aa3f771cda4650499b87a9e3',
    sprite: 341,
    practice: {
      hold: 70, buttons: [325, 327, 327, 326], right: [236, 289, 277, 261], wrong: [156, 187, 208],
      en: "Count the endpoints and the arrows. A ray has only one endpoint.",
      es: "Cuenta los extremos y las flechas. Un rayo solo tiene un extremo.",
    },
  },
  'shared-geo001-l01-p044': {
    source: 'd3366da58ddbd2833bfeeb5ecb75293cd3ef49987c31248d6806cc774f7f3aef',
    data: '602af6a38355e981f5ff209c33e56e5819c05e77e68d96669d42c5bec40ae1d3',
    sprite: 368,
  },
  'shared-geo001-l01-p045': {
    source: 'd693af84b772a93c60d319ccfe899e426caedd66800e76a215f9ec6878557fe4',
    data: '30668f1a66a6d464b82c1e1021f15f2a6916f41dce4c388e31a2706944b5bcd0',
    sprite: 476,
    practice: {
      hold: 80, buttonNumbers: [1, 2, 3, 5], buttons: [299, 302, 301, 300], right: [432, 473, 400, 465], wrong: [374, 328, 343],
      en: "The two lines lie in one plane. Do they meet?",
      es: "Las dos rectas están en el mismo plano. ¿Se cortan?",
    },
  },
  'shared-geo001-l01-p046': {
    source: '620e0246a0208d092a921f25bcb3eb9da07db6b1627302f04ffd2477dc63a438',
    data: 'a612cedf7c88d9b7bd4dc13362756d182a14d0abaf2542cd22e8b0bd25f4dbdc',
    sprite: 588, narration: 'media/stream51_tl588.mp3',
    practice: {
      hold: 178, buttons: [566, 567, 567, 567], right: [370, 386, 398, 536], wrong: [290, 304, 317],
      en: "Find angle 4 from the straight angle. Then use the parallel lines.",
      es: "Calcula el ángulo 4 usando el ángulo llano. Después usa las rectas paralelas.",
    },
  },
  'shared-geo001-l01-p047': {
    source: 'd036855185818baba5daa5950f31fcc44bb6c40246060022dc96ec071a5a3079',
    data: '6f8b9b1d12031b0c7c16fb7e15e9c566bf756e56e11cfa249f8c479357c31613',
    sprite: 450,
    practice: {
      hold: 184, buttons: [352, 355, 354, 353], right: [305, 240, 313, 272], wrong: [183, 168, 214],
      en: "Add the two measures, 30° and 60°.",
      es: "Suma las dos medidas, 30° y 60°.",
    },
  },
  'shared-geo001-l01-p049': {
    source: 'd6d7f5b4da5d5a22cf1f4be1642af730de9bc8987ea84c5547e65a65d67f89ed',
    data: 'd5d1ad5b6484008469221a96a6958a9890f89b9723aa0acd7fdc79735e8dd06a',
    sprite: 408, narration: 'media/stream0_tl408.mp3',
  },
  'shared-geo001-l01-p055': {
    source: '21bd35b046954a2867f7d68e05aaf853998cccf63ffceba0204a1c5338613539',
    data: '397b2751c60ed744275f3f0b03b91b3ae0afbbe57d258ea0a537af476c389d58',
    sprite: 237,
  },
  'shared-geo001-l01-p056': {
    source: 'cbba5cce96d21bf1e5185ea79da6b3bac8083bdb1b28d077ed7721f8c8d22655',
    data: 'e9d694b738d32a86025ea9f2125e3fa05c46508e1beccef6b277f96bc2c1da38',
    sprite: 232,
  },
  'shared-geo001-l01-p057': {
    source: 'c791e08c5a20f22065640baa4a237fa3b7c12df3c88f26a8fea8f32a17df177d',
    data: '09f7ec5ab98d40b992202edd8995c19a9d457102e7048d1b7fdae3651a2a4764',
    sprite: 272,
    practice: {
      hold: 905, buttons: [73, 75, 74, 76], right: [270, 249, 235, 209], wrong: [185, 171, 196],
      en: "Use corresponding angles on parallel lines and opposite angles.",
      es: "Usa los ángulos correspondientes en rectas paralelas y los opuestos.",
    },
  },
  'shared-nms002-l01-p006': {
    source: '4ad5f233a2625d2d795cd585278abfa232055f36f92906568621698d72c3cedc',
    data: '1833aa8e37f478924ceee432cfe891e7a3d09996687ee980964571de91fb60df',
    sprite: 89, narration: 'media/stream0_tl89.mp3',
  },
  'shared-nms002-l01-p007': {
    source: 'd6af65fff8de6958b8125fb45516df0f70ebc71c8e60ff8cd31efe138f27365c',
    data: 'f57d7421fdda2273bf8340305e15cb8400a4b2d428475c46208b95e4d6c7d33e',
    sprite: 120,
  },
  'shared-nms002-l01-p012': {
    source: 'e7f384d6f59446b63685e4578a747ff7b1aa411653f24bf503339a959e510769',
    data: '568f7f18b898bce99824afec1387d71a4458de86c384d3a46a19a27d8ffc758d',
    sprite: 54, narration: 'media/stream0_tl54.mp3',
  },
  'shared-nms002-l01-p013': {
    source: '3be54c99a5fdad5aa5e31dd736039d5b4bdc00980a793c317f8ae9543d5ddfcb',
    data: '6e6b46b8ce0d4b0a81ce9bc2a4466fd0bae77a6fbbd82413324111b446014e27',
    sprite: 112,
  },
  'shared-nms002-l01-p023': {
    source: '786e3a3e22f8d757a4943586435428bbfa5533cad2787bbd75337941da172421',
    data: '72d48d78b4ca88e01b4acfa031df6daf5bf18f13a124193cb06b953583d1aaff',
    sprite: 59,
  },
  'shared-nms002-l01-p027': {
    source: 'dc386a58be9dabe0d3a6eabed5664551cfa35d6f10d17bcf95a94ba4c01a09d0',
    data: '5702ec9a3d2fb39a3409259a8ce7f0ada95c3ef15fbc73b8e4deb73bbb5a8631',
    sprite: 344, narration: 'media/stream7_tl344.mp3',
  },
  'shared-nms002-l01-p028': {
    source: '1309c39e9a0bc69561132a8e0bd8ec605ceee7decaba250bddf44951c0a15799',
    data: '228813721f1c78b3e13491e415d7be5fda0866782141fdc97913c65aebcb1e87',
    sprite: 123,
  },
  'shared-nms002-l02-p043': {
    source: 'a6a13838f1301d7665dd4f8a96c561fd3ef23e90ffeaf6e433909d26cc419528',
    data: 'ff3bae76accf55e3fbbb1c5a61ab660cf346978525ab3257c72fb98a1d84d00f',
    sprite: 250,
  },
  'shared-nms002-l02-p047': {
    source: '6298123b7431ed8aad86a409125c7db979bfeeaf272efd67188d12f66e2d7df6',
    data: 'b0ce0534f511ae90dffeee9f49aada54ef5c0bee9d6dff9e2c081aed89cde32e',
    sprite: 81,
  },
  'shared-nms002-l03-p019': {
    source: '1410a698ba7236e2ccc9197c7d57cbf1fc9261e0600224f339e7b44383862d00',
    data: 'eb196196b4e1ea66787b20d197324f67915014b9428d1b0173e5c47644f88394',
    sprite: 32, narration: 'media/stream0_tl32.mp3',
  },
  'shared-nms002-l03-p020': {
    source: '0e8d22623b6cc07982859563df7a87e88f5e59a93e6726b1f4722a1e4b553218',
    data: 'c7f71b4082191f4550059819a6204e2704b5d4fd943b8fa750e236b000519814',
    sprite: 128,
  },
  'shared-nms002-l03-p041': {
    source: '215283766158d75e39160d0b29c78988252662618ec73ff1fc28abdd7a2a1d2c',
    data: '92a1bae2f6c672ea60fd80872cd2f05dea01efec3bdb1b9f288309c28b27b35e',
    sprite: 252,
    practice: {
      hold: 60, buttons: [43, 41, 42, 44], right: [232, 200, 248, 173], wrong: [104, 127, 116],
      en: "Look for the first positive multiple shared by 4 and 9.",
      es: "Busca el primer múltiplo positivo que tienen en común 4 y 9.",
    },
  },
  'shared-nms002-l03-p044': {
    source: '481dfb3901f8b024f4ec9433a551d7f474fbbaf989985dc295e26f5b099b4960',
    data: '35e505773628f26f695efc17614816731c362b5d6f2f97921e17d909b24793b9',
    sprite: 263,
    practice: {
      hold: 231, buttons: [43, 45, 44, 46], right: [242, 210, 258, 183], wrong: [114, 137, 126],
      en: "Write both fractional parts in fourths before adding.",
      es: "Escribe ambas partes fraccionarias en cuartos antes de sumar.",
    },
  },
  'shared-nms002-l04-p011': {
    source: '36d06adec8899bf5067787f46dc63b4e05eec191b65dc4745158bf59cf163996',
    data: '817eeeabb9892c0e62511cbc116bbbd425609594cb5efaf1cac90ca0355f5f2c',
    sprite: 28, narration: 'media/stream0_tl28.mp3',
  },
  'shared-nms002-l04-p028': {
    source: '9f73a08885b6806932f8b7ca5d1a0c7b90ac725122b7de6d030b6b6d05c67e98',
    data: '8b73dac853558910e80ef1f19364545254212476fedf9077dc31d750788448bf',
    sprite: 338,
  },
  'shared-nms002-l05-p014': {
    source: 'ad4b715b30820c9c7792ded1ed56dae785d61fffb1318f4602d33570dcc5fdad',
    data: '1b460399509d0e23947555a9f275f1f8830c49be510e3c91b0d7dd729ae44165',
    sprite: 106, narration: 'media/stream0_tl106.mp3',
  },
  'shared-nms002-l05-p017': {
    source: 'b420566d62d313906c39cc2c5ecfd3aa8f54279a363cb047e7003c0171476c7d',
    data: '152b24e19d90196ae96ced776e46f33fd5fc96cd8627927d065bedfd7c23bf2d',
    sprite: 30, narration: 'media/stream0_tl30.mp3',
  },
  'shared-nms002-l05-p021': {
    source: '59b32c3a86e011307d729335b55525b62d9ffaffda118bec7bcac156c7a2fb22',
    data: '37f4014fbfaee6eb509b00c813e75b1bb936388d99ceebb4a57086e369d2a058',
    sprite: 79, narration: 'media/stream0_tl79.mp3',
  },
  'shared-nms002-l05-p033': {
    source: '3882f38f07ac5e5f2c540e5841a583f6afcb15185925bbde6bbe3ca6effcb6be',
    data: 'd1f56a760f48fe4c5618f781e864f36c7d59f2a7166d7e6b3b03893c051cf243',
    sprite: 298,
  },
  'shared-nms002-l05-p047': {
    source: 'f27dc7e0faf32d3e112c1c9a4e3562627fc82ea098c368a00a56c59bc3234eb4',
    data: 'cb0b3ec548df1893e2dda1f0b9fd612eb3882343595b3b2b5d8797d5337c352f',
    sprite: 420,
    practice: {
      hold: 854, buttons: [198, 199, 200, 201], right: [388, 330, 309, 356], wrong: [238, 250, 278],
      en: "Each gallon fills eight containers.",
      es: "Cada galón llena ocho recipientes.",
    },
  },
  'shared-nms002-l06-p031': {
    source: 'e4ce5d258c21f91c6fe56dce7ad265659eb82c9807705321eeb6052b5215b9ab',
    data: 'f905482d0597fcc54c36718ce11628cfee6fa6018be5ea101f2a77480d67c5a3',
    sprite: 247, narration: 'media/stream9_tl247.mp3',
  },
  'shared-nms002-l06-p039': {
    source: 'f5dd096de6a7a1acff41aa5eebc81cf903e356ed0f7fdb01c53c5351e652b14b',
    data: 'decbdf8d6353a785a393ab8537dc668a8d6cb72a6bbee05071e4133a97d80175',
    sprite: 232, narration: 'media/stream9_tl232.mp3',
    practice: {
      hold: 201, buttons: [33, 33, 32, 33], right: [210, 178, 226, 151], wrong: [82, 105, 94],
      en: "Multiply $8.99 by 0.0825. Round the tax to the nearest cent before adding it.",
      es: "Multiplica $8.99 por 0.0825. Redondea el impuesto al centavo más cercano antes de sumarlo.",
    },
  },
  'shared-nms002-l06-p047': {
    source: 'e0d5d993f757d972ea326672f8b3ebf318b3a2e785710d34bb95daf40956cf1b',
    data: '56914b6d2359368729fd439b9ec48491ef0c2c7e03fedbd7f3d00f2e894c8e56',
    sprite: 349,
    practice: {
      hold: 836, buttons: [154, 153, 155, 154], right: [334, 276, 255, 302], wrong: [184, 196, 224],
      en: "Subtract the smaller rate from the larger rate.",
      es: "Resta la tasa menor de la mayor.",
    },
  },
  'shared-nms002-l07-p003': {
    source: '3ab20d95d04f7e0d46de8c7e01500f1fb45576a7eea123c389d3da9233ab516d',
    data: 'ae3e56568696914ecc660f8e4e1606a83df012ef77a7830174c33f0dfaa47630',
    sprite: 370, narration: 'media/stream0_tl370.mp3',
  },
  'shared-nms002-l07-p050': {
    source: '8aff84073002d47ab681e468d735e10963f09ca8f20ef501e5784adad5c59f81',
    data: 'ba716a3c3bc3601850a10822fded0a109c9a10f5b54e921c14fbec75f531c2ef',
    sprite: 286,
    practice: {
      hold: 901, buttons: [136, 133, 135, 134], right: [269, 248, 234, 208], wrong: [184, 170, 195],
      en: "Every five feet of length correspond to one inch on the drawing.",
      es: "Cada cinco pies de longitud corresponden a una pulgada en el dibujo.",
    },
  },
  'shared-nms002-l08-p005': {
    source: 'd195b7ff5b011e8b957861d1b63d17b019fb2856f79ab55a813ea115dcc15575',
    data: '11180d579771c86959dcdeb42a4998a0faa8b8bb3081029dbb832ec32c70feda',
    sprite: 190, narration: 'media/stream0_tl190.mp3',
  },
  'shared-nms002-l08-p007': {
    source: 'd7517e17bf7fed24b3a3aea729d85b473bdf073741a267c7e1f93c9a865377ce',
    data: 'e515a753997daa78e28a4d118afe77f9406eb416d20338549d10a663ab930694',
    sprite: 28, narration: 'media/stream0_tl28.mp3',
  },
  'shared-nms002-l08-p013': {
    source: '8cdfb031f2cf7664294a97234cb9d70f155cd49136d370ea0d948bd88fe45061',
    data: '0cacc318dd1659efacbe3eb01ecf8094351fa7ea20f85cb3ae30a044c3d4c791',
    sprite: 34, narration: 'media/stream0_tl34.mp3',
  },
  'shared-nms002-l08-p016': {
    source: 'a325cc57c87f09ced0d8425e1bd35f6043be459cf14819998d51f0f1afe2797e',
    data: '79877d00bb851618e5e65deb2a13e38dad166a815dcbd6bc75f9854115cf6462',
    sprite: 21, narration: 'media/stream0_tl21.mp3',
  },
  'shared-nms002-l08-p019': {
    source: 'de601d9a180f9b0c10c223c5762e0e19c3a988b208ad0c9583e9c687d9768448',
    data: '9e09d42e3c83be26c7f3b48f6bc1f58e3d740f59094fbbba9a5d6e561085612e',
    sprite: 22, narration: 'media/stream0_tl22.mp3',
  },
  'shared-nms002-l08-p022': {
    source: 'c469decfe61ca5478a8c017e4764c504f78608e4bd03850058f2a6c4f640ea5d',
    data: '358cb64351ab2f50dfc2c27f9758f8539155bb0e542357b2aa42c98b28187a0f',
    sprite: 35, narration: 'media/stream0_tl35.mp3',
  },
  'shared-nms002-l08-p028': {
    source: 'b7dd5a7f6b1979d2ff16d546bffe3511cadb82e0d4955f22c0859de653364e16',
    data: 'dc3eba5374f5aec72c1c71cf20af47473cbc6c7cc710a5496b2ebd245ae16671',
    sprite: 40, narration: 'media/stream0_tl40.mp3',
  },
  'shared-nms002-l08-p029': {
    source: '0642574111e717dbe910df774ddd097e096b0dc1fce1262280ea04ad6eb77dc4',
    data: '90c8bb1cb4dd2da6dedb2c679c4fe1d55c7755f32b54159a4289ffe9f25a2202',
    sprite: 39, narration: 'media/stream0_tl39.mp3',
  },
  'shared-nms002-l08-p031': {
    source: '659d200c589dd2eddb967780bdad88efdefb337ba4bc9de4b642fb4257e9b0e2',
    data: 'be18c3a63523882e4da724b94aef9d8539c46a20d15874b2fc9f616ac8261003',
    sprite: 62, narration: 'media/stream0_tl62.mp3',
  },
  'shared-nms002-l08-p032': {
    source: '9e22e07b80437740bb82974ae715b5f618f302a563af86ab4f0178522616f8a4',
    data: '7655388be91c9fe8ed5accc2bb91f1e75acb04295e226ea3ed33b23e7e83c166',
    sprite: 148,
  },
  'shared-nms002-l08-p033': {
    source: 'f79881854ed8376612c73b9702069d69fb7ac1cf4a0ad1ec4ee3ac0ea2942ec9',
    data: '83ef0c2fb8e5271487d946b37d2df6826ad758a43f7fd7a48179bd9c453894aa',
    sprite: 29, narration: 'media/stream0_tl29.mp3',
  },
  'shared-nms002-l08-p034': {
    source: 'd728440ce005e219d871a6cb4d6ef353d4348219fd4871621844406d679973c0',
    data: 'f69bf643fcda3783c2c7e0698fb5a0c1ff35d733d9ca04f27632c8bf6cbea67f',
    sprite: 40, narration: 'media/stream0_tl40.mp3',
  },
  'shared-nms002-l08-p035': {
    source: 'f0a5785a7ee1b77e409cda2a717f8ff5a29a58a7e4b559c80fde505aedcf2bba',
    data: 'a46c4b131664f72dc5afa8b4d5467fd65a1b2a09e2ab530db68604912adaa90d',
    sprite: 224,
  },
  'shared-nms002-l08-p042': {
    source: '8bd37afa369573cbfc7f7ba0bf8f566051f76df6a19a9c083239b6fa237d27d6',
    data: '43b5de659f5075f7729de28695c0d39cb8d511185ef8ed6c8e3caa4d05c39dfe',
    sprite: 191, narration: 'media/stream7_tl191.mp3',
  },
  'shared-nms002-l08-p043': {
    source: 'b5f1b8109b7c4eaa332ac3ebf489a5046b19985bec7ed0f0de283361ee212ce1',
    data: '29cc8b149db949c2552f94c954108bf70273355152b66ec251ce6c640db075ec',
    sprite: 239,
    practice: {
      hold: 101, buttons: [35, 36, 37, 38], right: [197, 211, 232, 185], wrong: [113, 143, 83],
      en: "Replace x with 3, then use two factors of 3.",
      es: "Sustituye x por 3 y usa dos factores de 3.",
    },
  },
  'shared-nms002-l08-p044': {
    source: '3e188141711d56ea080c22942cbe368e5cf7a016dd84ddc2ea52a69faba95606',
    data: '1c39cf7ecb5cde890308ee3b648b3731b2cae983b3450e7c4be856828e9b251a',
    sprite: 259,
    practice: {
      hold: 102, buttons: [37, 38, 39, 40], right: [215, 150, 223, 251], wrong: [124, 112, 101],
      en: "For the negative exponent, take the reciprocal of four squared.",
      es: "Para el exponente negativo, toma el recíproco de cuatro al cuadrado.",
    },
  },
  'shared-nms002-l08-p045': {
    source: '2c62f64f7bd528af26370361fcbfd06aa7b7b2b8af3a27a96c717192a9e1f187',
    data: '3800c3e5cacc1803751383971bcbb868b58ae41a3d474563fbb8b983e6d76181',
    sprite: 241,
    practice: {
      hold: 78, buttons: [38, 40, 39, 41], right: [198, 212, 233, 186], wrong: [114, 144, 84],
      en: "An exponent of −1 gives the reciprocal of the nonzero base.",
      es: "Un exponente de −1 da el recíproco de la base no nula.",
    },
  },
  'shared-nms002-l08-p046': {
    source: '7f70be36666ccb83c3492436f7cab3f6008729a8f9b368a7c0dbc9e146a5fccc',
    data: 'c63acfd0c866b5b1cf1526689505077bd1d90f5b4774bc8a0db0f844a11d450e',
    sprite: 239,
  },
  'shared-nms002-l08-p047': {
    source: '539b83564b4d3b66457b9a31ea0535b2cdb1f353e18a4dbdc91a54dcf39ce116',
    data: 'd6277d29ce99d4ee5c941f989bda47bb41d4c3887022d3455507d48ca9fb505d',
    sprite: 253,
    practice: {
      hold: 64, buttons: [44, 43, 45, 46], right: [208, 222, 243, 196], wrong: [124, 154, 94],
      en: "Ten to the negative second power is the reciprocal of ten squared.",
      es: "Diez elevado a menos dos es el recíproco de diez al cuadrado.",
    },
  },
  'shared-nms002-l08-p048': {
    source: '785d55b7c0c7c6fbb3d22b8a8484ee6dc8ceeae6a2e849a6eec4ef47c599f30c',
    data: '8be9041691d43979878a09de0ec8d0e5d7cb36f4669afebb64c1b5c591ea15e2',
    sprite: 254,
  },
  'shared-nms002-l08-p049': {
    source: 'a45224cacb19ed7a6582087c898b3f1be475333606c25b28e3d726520510f5ef',
    data: 'c5bc26698c794f30a6706c5fd4c867dff79d15a07268169df385262b03c95356',
    sprite: 105,
  },
  'shared-nms002-l08-p050': {
    source: 'd8d920becab34e4568f77dfd5ac5deb1b5fb97e27ba7bee3796804470a34034d',
    data: 'cc895350313f10a533400e0b8cfa8746026693fdf6aa7d99a0a867df759a428f',
    sprite: 664,
  },
  'shared-nms002-l08-p056': {
    source: '0115f506553ed9071d8da86a1a8e1d0839046e5b8b6cf07bb2931294c8d2b746',
    data: 'f475bbbb50acf6e38c40f066f8d9033d184b25c3b183af724c808c9f4397f813',
    sprite: 306,
    practice: {
      hold: 811, buttons: [138, 137, 135, 136], right: [212, 253, 180, 245], wrong: [267, 278, 289],
      en: "Use three factors of 4 in the denominator.",
      es: "Usa tres factores de 4 en el denominador.",
    },
  },
  'shared-nms002-l08-p057': {
    source: '5f0f05aa0bb0bb26bb58e5df4f13b310bdce6907c40f9d1db8fd2fd666804cf4',
    data: '9e77ebe6fcb7751237691290dc8554af9395f1e2508ea1830c058be29484dea0',
    sprite: 326, narration: 'media/stream9_tl326.mp3',
    practice: {
      hold: 912, buttons: [140, 143, 142, 141], right: [229, 245, 205, 257], wrong: [309, 269, 281],
      en: "Count the decimal places moved and round the coefficient last.",
      es: "Cuenta los lugares desplazados y redondea el coeficiente al final.",
    },
  },
  'shared-nms002-l09-p040': {
    source: 'cd618758232b83de37be1f5c8b8358891181847688d5d6560efaa0c6d618c419',
    data: '409018e90c2af5b8e0b9516c35343246e757f75075c8d129d0aa882d70ed28fe',
    sprite: 228, narration: 'media/stream11_tl228.mp3',
    practice: {
      hold: 113, buttons: [40, 39, 41, 42], right: [152, 169, 216, 195], wrong: [97, 115, 127],
      en: "There are six tickets. Each one costs a dollars.",
      es: "Son seis entradas. Cada una cuesta a dólares.",
    },
  },
  'shared-nms002-l09-p049': {
    source: '7f4ba5c1459b1af3fe4b687b7d070eecdef06a5086126f64eeb694a865411a18',
    data: 'b815fc007ef41d77852d25b5f427eb72ab56c0ddf141c60be63edb70280e7a2f',
    sprite: 303, narration: 'media/stream8_tl303.mp3',
    practice: {
      hold: 809, buttons: [137, 134, 135, 136], right: [244, 285, 212, 277], wrong: [164, 175, 186],
      en: "Multiply and divide from left to right before adding or subtracting.",
      es: "Multiplica y divide de izquierda a derecha antes de sumar o restar.",
    },
  },
  'shared-nms002-l09-p051': {
    source: '3b67b961279a767a4124adc07990c667eb82020d782dc773b7f61136692200bf',
    data: '1966cb19a5a080b24c9cd9b440653c6795df80aab8313966d44481d3e1845615',
    sprite: 278, narration: 'media/stream8_tl278.mp3',
    practice: {
      hold: 764, buttons: [128, 126, 125, 127], right: [260, 239, 225, 199], wrong: [175, 161, 186],
      en: "Thirteen more means add thirteen.",
      es: "Trece más significa sumar trece.",
    },
  },
  'shared-nms002-l10-p014': {
    source: 'a5e6dc5e0aa1d75c9f97ec94a27720182fa1e6f1e07014bc5f17d641b488b031',
    data: '8b777d2a91dd514a0a8133acc7bc3ffb7238439d7eb41d0bb5cf268a65f7ddfb',
    sprite: 251, narration: 'media/stream9_tl251.mp3',
    practice: {
      hold: 173, buttons: [36, 36, 37], right: [214, 149, 222, 250], wrong: [93, 63, 123],
      en: "Round the daily distance to the nearest mile first.",
      es: "Primero redondea la distancia diaria a la milla más cercana.",
    },
  },
  'shared-nms002-l10-p035': {
    source: '625e30b354ccf51cb86cb13c603fce4b0f08c5118317183cbaf2773d4fc81c8e',
    data: '7ba92039a2fcf531144023917fe8bb7b02b3abbcd98771ae09cd31acccb40c46',
    sprite: 199, narration: 'media/stream9_tl199.mp3',
    practice: {
      hold: 112, buttons: [34, 33, 35, 36], right: [130, 147, 193, 173], wrong: [105, 93, 71],
      en: "First round both 8 and 42 to the nearest ten.",
      es: "Redondea primero 8 y 42 a la decena más cercana.",
    },
  },
  'shared-nms002-l10-p036': {
    source: '4a90a8298fc7a520bd99cf4da6eac15cdda5522daa7052d32ab8200b03810cae',
    data: 'aeb6bfb433d9899d2941297cace31356a56f50e9241fd19c6b5c23b4b7cdaed2',
    sprite: 270, narration: 'media/stream9_tl270.mp3',
    practice: {
      hold: 193, buttons: [37, 36, 38, 39], right: [222, 157, 258, 230], wrong: [72, 131, 102],
      en: "Subtract the discount. Round the final price to the nearest ten cents.",
      es: "Resta el descuento y redondea el precio final a los diez centavos más cercanos.",
    },
  },
  'shared-nms002-l10-p037': {
    source: '998f0e5fc575a68e06f835808031e8b2535ee37bb3f18566e8de83b8d9338710',
    data: '0c9d254cc7c653e9d0179caa7bced94633210df95cae909d4cb3357b6f827114',
    sprite: 202, narration: 'media/stream9_tl202.mp3',
    practice: {
      hold: 184, buttons: [35, 34, 36, 37], right: [128, 145, 191, 171], wrong: [103, 91, 69],
      en: "Round the cost of one notebook up to the next dollar before multiplying.",
      es: "Redondea el precio de un cuaderno hacia arriba al siguiente dólar antes de multiplicar.",
    },
  },
  'shared-nms002-l11-p007': {
    source: 'afc0d17523e1f062128750d922ac8ff5fdb8466eacdb28a12df6ae1483d531aa',
    data: '8599a7d8695f1eadd70f8e2d7f1f721d1c0ef0ed6bd1aafb7adf2d11847b6499',
    sprite: 37, narration: 'media/stream0_tl37.mp3',
  },
  'shared-nms002-l11-p012': {
    source: '6a374691151f299737f718a17921db4d50b68040c6516df1d779279f17a002a5',
    data: '3b60f048379179bf3b7e55ce5e61654e50df2e8ca4573dfd1b3bcf84778979b5',
    sprite: 43, narration: 'media/stream0_tl43.mp3',
  },
  'shared-nms002-l11-p013': {
    source: '4428cd1ec3380278a15310580187a282d0ee148eef943379cf7e6be8835111c0',
    data: 'c9a00c0cbbaa04b9b18d16d80923abd283b816a89d9f9655231626015aa570e4',
    sprite: 55, narration: 'media/stream0_tl55.mp3',
  },
  'shared-nms002-l11-p014': {
    source: '9d79c185ac136146d1106d8f9082707646d2f0b3990d739ee06a00bac73a6092',
    data: '329a5367deb8d7b88603017cdf9a9732769fb0bfd00e4384478bf731405f49f2',
    sprite: 237,
  },
  'shared-nms002-l11-p015': {
    source: '8c58397c556153b5f2104398939a179af077babafb469caba63ef214818c9b55',
    data: '58d95cb96ab20981f2adfb66c693cf73848e28978a3222fb200c8545426fab3d',
    sprite: 36, narration: 'media/stream0_tl36.mp3',
  },
  'shared-nms002-l11-p027': {
    source: 'bf11159ecf9dbb76b887f303e707bc0f55697e5ec8b5386ea1b3d6eb524632f5',
    data: 'b84b0d8858edf955bdcb59cfa0219c5e05157f7dba5b2de788cedc6c8bc1ea0f',
    sprite: 142,
  },
  'shared-nms002-l11-p028': {
    source: '49ec36135da8b791969856e2e75b0ea556f107793ef4c1c3d6e7418245bec4e6',
    data: '89b90543b4b5a093bc09cf23a3692bf7a15831b20c4fd5cd2c3dbc7e28698205',
    sprite: 254,
  },
  'shared-nms002-l11-p037': {
    source: '7b289faaeec2430a33a45715a5579e4b7ac3dc63c63b2c4e16a09a885954b165',
    data: '2b1c9141eae378f9d9b028a172f56215efb2be4ee47ee7dd767981a54499885a',
    sprite: 279,
  },
  'shared-nms002-l11-p043': {
    source: 'fc1e9032cf622539b4cda77cb8728488565ce853717daefee7ec78dd6a01dce7',
    data: 'fa13330ed97cdef96c572bf7d4c141ab528b5ae9a8118cd9195555372afa6569',
    sprite: 382,
    practice: {
      hold: 805, buttons: [169, 166, 168, 167], right: [323, 364, 291, 356], wrong: [225, 236, 247],
      en: "Compare the positions on the number line.",
      es: "Compara las posiciones en la recta numérica.",
    },
  },
  'shared-nms002-l12-p002': {
    source: '5be9f737d2fbfe93f0cd9f94628954b2e9ca9a075d25eedb5d3497afb628a854',
    data: 'e5154e7843420930b015380eb76597fe5f457e2735b78ae163735f0cc13e0d27',
    sprite: 492, narration: 'media/stream0_tl492.mp3',
  },
  'shared-nms002-l12-p004': {
    source: '5721cde0ada7c7afd09217e9c6c1d0e139e5991ed6fbc64cea6259923023d65c',
    data: '8be3d497aa68963f7c3279069f495a6a6fd1b8e98674b5b70f5dc7398e40dbb7',
    sprite: 165, narration: 'media/stream0_tl165.mp3',
  },
  'shared-nms002-l12-p006': {
    source: '0a753870dc02b93730c20e2210550a7266a15bdf5a151da4bdf1095c7287b480',
    data: 'ebb6f69297407ffb691732284737a71971aad754c8e318f07397f8c412d5af32',
    sprite: 37, narration: 'media/stream0_tl37.mp3',
  },
  'shared-nms002-l12-p007': {
    source: 'e2924e461985daed7bab7b21e318144b41cb39f78d07b0b16177eef7a5485577',
    data: 'b2c6b8366276880753e419f50dfe9b596a87a3df163c2486cd326c0e4d08ce9e',
    sprite: 268, narration: 'media/stream7_tl268.mp3',
  },
  'shared-nms002-l12-p012': {
    source: '3de1bba6eeb9ea47a92ffe0d5fe6e8f7d0c708a6972db3043dc2145ad485539e',
    data: '1cbead74d8e3d0c76fef6de7c749c859ed28700d3d40ba3eb58b40a6d5c7b882',
    sprite: 101, narration: 'media/stream0_tl101.mp3',
  },
  'shared-nms002-l12-p015': {
    source: 'b325843b12aac06f8da58c7c013f73a3a7985106dfb08ba1d1392d6624fe702e',
    data: '51dc1ce638fde0b9e4ac79c2a4d6a2898ae3e900692f8e84c82fb16dd397bce1',
    sprite: 55, narration: 'media/stream0_tl55.mp3',
  },
  'shared-nms002-l12-p026': {
    source: 'eb26117720ffd27187e98a378a3a2e7fb8a12b512881729e1b9d854e15299524',
    data: '6509fe35369849a26e3fcee580c6987de52d6a68a548f29e00652ccf7726a426',
    sprite: 225,
    practice: {
      hold: 71, buttons: [50, 49, 49], right: [104, 118, 139, 92], wrong: [176, 164, 206],
      en: "Five eighths is strictly between zero and one.",
      es: "Cinco octavos está estrictamente entre cero y uno.",
    },
  },
  'shared-nms002-l12-p027': {
    source: '4ff32675ce8d760d02de29a7325e62abf0b272c361282788ad467a6b9e640391',
    data: '68f5612d917b2d2ab1f2934008e92312f7b71006abb0c035dbed804f4e29b231',
    sprite: 59, narration: 'media/stream2_tl59.mp3',
  },
  'shared-nms002-l12-p036': {
    source: '40aa91687a013295351ecdf2735969d4c4a8bcb8d95b34e40f05c1549c009c18',
    data: 'd38e9eaedaee47a6d001fad4b9f14c4f259f92a09da5b3eac94816668b0eeae7',
    sprite: 151, narration: 'media/stream0_tl151.mp3',
  },
  'shared-nms002-l12-p037': {
    source: '1d02b68ead7f03cb52a0e79b41eae3b87d491690f746c0a19a199176f464f90f',
    data: '8d8649eca9e7a243922e6b3b6d410ba52d829081683a40eaa9aa9f83eae3005a',
    sprite: 63, narration: 'media/stream0_tl63.mp3',
  },
  'shared-nms002-l12-p039': {
    source: 'c56c5107b8beddfe1ced5d42c546650649ed8975efefca4d7e83e9b7dbb6b683',
    data: 'b40e9f67039a06fe9a9c1d9784fe571a4e08700c9e84951b8f341ee57b7da9ff',
    sprite: 57,
  },
  'shared-nms002-l12-p040': {
    source: 'ec18e9fd77650566857d995ceba783eacaafe84311618c94ca4310a58d30c91c',
    data: '2bd1e5746d4af92e5818585e37c04f136917a0e269e17cda819269e2d8fcfaaa',
    sprite: 89,
  },
  'shared-nms002-l12-p043': {
    source: 'cda5cd6ea1b51831484d240e2b1ae89ad12931de7b2cba8489c66c74602e240f',
    data: 'b464232358cc26c9b62059222e17fb6b56b91af758af6673b5aedd7976ad21ab',
    sprite: 196, narration: 'media/stream9_tl196.mp3',
    practice: {
      hold: 131, buttons: [20, 19], right: [160, 174, 195, 148], wrong: [58, 46, 88],
      en: "Convert the fraction to a decimal and compare both options with e.",
      es: "Convierte la fracción a decimal y compara las dos opciones con e.",
    },
  },
  'shared-nms002-l12-p044': {
    source: '3fc36cb86948f330ca11d0d51148a11abe3772748b60bfdc434e5bbe8a045d5b',
    data: '87cef43a10b31c123ef42c9f4fab4a6f04621e7631a1449f18c1ca24100b84f3',
    sprite: 16, narration: 'media/stream0_tl16.mp3',
  },
  'shared-nms002-l12-p046': {
    source: '9801b1d028df7bbfb43930e174c018817ac788f3e357ee85918e3e22afb78be0',
    data: '889b2bf088d2a40ecf109c520af9f2fa916a69ca9241950a5848d3c7a739746e',
    sprite: 260,
  },
  'shared-nms002-l12-p049': {
    source: '6dd52bd0a649b78bc695b2339b3b53464018da8d956842a1de2450c369c4a376',
    data: 'afea71051e560b072403921fefd7b2c17a86e19030a9d8143a4a5aef85e1a5a6',
    sprite: 240, narration: 'media/stream9_tl240.mp3',
    practice: {
      hold: 59, buttons: [35, 36, 37, 38], right: [206, 174, 222, 147], wrong: [77, 100, 89],
      en: "Check which radicand is not a perfect square.",
      es: "Comprueba qué radicando no es un cuadrado perfecto.",
    },
  },
  'shared-nms002-l12-p061': {
    source: 'f5e828fd0d98678d66da419e188cc87fa92cb09bbd4bc0991f2f70b9612833e2',
    data: 'dbeb58f5512bbc7e5d883877e3545c3beb7e7d1fa74ae46d7bff7bef6e3e4bee',
    sprite: 351,
    practice: {
      hold: 939, buttons: [143, 144, 145, 146], right: [308, 250, 229, 276], wrong: [158, 170, 198],
      en: "Use 3.14 for π and multiply by the diameter.",
      es: "Usa 3.14 para π y multiplica por el diámetro.",
    },
  },
  'shared-nms002-l12-p062': {
    source: '37547cf78d44e4700600b6179d7922f3f6adfe198cbce653599e24c14868aee5',
    data: '8e6cd3135cb936411dd7843b5ab1d1acf8115021225d45be699e421cc1164405',
    sprite: 347,
    practice: {
      hold: 750, buttons: [138, 139, 140, 141], right: [303, 317, 224, 271], wrong: [153, 165, 193],
      en: "For every circle, C divided by d equals π.",
      es: "En todo círculo, C dividido entre d es π.",
    },
  },
};
