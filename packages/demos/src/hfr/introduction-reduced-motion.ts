import type {HfrReducedMotionState} from "./reduced-motion";

function introductionState(sourceSha256: string, dataSha256: string, sprite: number, frame: number) {
  return {
    dataSha256,
    state: Object.freeze({
      kind: "source-readable-static-state-v1",
      sourceBehavior: "audited-noninteractive-introduction",
      sourceSha256,
      frameDomain: `sprite-${sprite}`,
      rootFrame: 6,
      frame,
      maximumInitializationTicks: frame,
    } satisfies HfrReducedMotionState),
  };
}

// Each opening is bound to its source, release data and readable title frame.
const introductions = new Map([
  ["shared-alg001-l01-p001", introductionState(
    "cd5d73e2aed3214c547dd7758d0201905ce39e7cc0dcfc6d6473ca177d764650",
    "cabe7473180c55b3bb18a8e5cbbf6fd398b73ddb0fff084c16e877efe3e4b003",
    83, 134,
  )],
  ["shared-alg001-l02-p001", introductionState(
    "37b19c1bdd80b60db7e172f1e70fd6b90d84dcf1511d5b8e3e2d364b27e93562",
    "05b7262d8adea0bc0bdf5042ceb60ac2a31adae97c8825a5b98f70ba6cfcc3a8",
    142, 133,
  )],
  ["shared-alg001-l03-p001", introductionState(
    "36bdd014717f47565080bdc33d2422ffecc5fd64b093664e49977541c6f20504",
    "ecb46d1164dcf7c9efdb0bbc22e404a68d6b03334418d9a9910d91b3537ddf9e",
    28, 101,
  )],
  ["shared-alg001-l04-p001", introductionState(
    "3818f749f80f79eab59149a3d823aae1de5613e663253a97ad0bbd07473e4e54",
    "accd168a174ae80c0fe0bc095f72e7fa64378905823d0273b5f4511cf76216b7",
    142, 132,
  )],
  ["shared-alg001-l05-p001", introductionState(
    "54aedabb6688feb995ec20a4d7470578825db3b21d56d8cfe7a5cb8be662a7c9",
    "e35c0b798d6848c69cd2e751bd842944af74f41353ca13d03fe04151a32c6b41",
    142, 138,
  )],
  ["shared-alg001-l06-p001", introductionState(
    "9daa5ffe3a1ea275d9467eadafc7addbbb26d14ad1c289e84b3f66f6b0ab9d35",
    "6906bb227a598ed6b76f347298b4abba4b00f300e7176b3d7c3cefcb270d2ae8",
    142, 133,
  )],
  ["shared-alg001-l07-p001", introductionState(
    "cef7d8d01efa3a8cc1f2a6d6e6334213c23892e0375bdac72624fd6979c16821",
    "095bf7a8857223aa6c6437cf04c8af665364384ad3cfcb1fa6f52ebccd0985b9",
    142, 137,
  )],
  ["shared-alg001-l08-p001", introductionState(
    "f0b332dc6586753bf485740cf4e9fa00833a5a2c929d546b1190fecd391eaaf7",
    "e16d8fe23912377afce0ab80d53f9af4375d018106df9e7f4ad89f6c4df8a1b9",
    142, 129,
  )],
  ["shared-alg001-l09-p001", introductionState(
    "206af9838fc8f95f1c328a167e49445652fa3101ed88f6c120df25d79908e7c9",
    "652e4ad560f23f05f77653266dd266fd85b00dc90e105d0e1871794931098011",
    142, 133,
  )],
  ["shared-alg001-l10-p001", introductionState(
    "f07c58f5f9564958352ae69a45dd3b6c0e819e4d30da0a291d26617a12694cc8",
    "b9edd7f384119a06ad3b682cc355817b0e017b34cd8f2edfb8d508b55104930f",
    142, 142,
  )],
  ["shared-alg001-l11-p001", introductionState(
    "6f1241891006db46f31705a0eb721d556c30b7237f3ddfdf9a309208115ac5a0",
    "9fdd567f4188f6255de416ea0ff79687443efd910764b840fc4e07f2797aaea5",
    142, 129,
  )],
  ["shared-alg001-l12-p001", introductionState(
    "393da0d6755e706bf849a2cff0796823e129fa6bc7f438b93d09c05547679b67",
    "6e2b15b81e0d4beef14e9d1b06772c51089be7776623014ed3ae64e394da676a",
    142, 129,
  )],
  ["shared-dat001-l01-p001", introductionState(
    "9cb2f39f0f33fbf7a100f1f306424051864d932c7107b97649e88ae3253203c6",
    "3e083c377deca77064f15818d46ceccd869739f26cad2102aac49b701e5dbe3a",
    133, 136,
  )],
  ["shared-dat001-l02-p001", introductionState(
    "4ab3d5c0e4eed92012d28feff4c03b3112724a1a9539069172a35be8bff2a169",
    "411e74445ff5719d39e5d1d2292beed940ab4eee554b784ffdccc0dee762ec9e",
    137, 136,
  )],
  ["shared-dat001-l03-p001", introductionState(
    "316d29fc2b8f20d2f4e2b62f54e2ba597675e7d7595351cf6b07b2e83194c9b3",
    "da89827928653c9e8e2e8ffc70d9e6d3fed9d604ce274b198d103a6a0432d837",
    133, 136,
  )],
  ["shared-dat001-l04-p001", introductionState(
    "29ba84b44c17068fe766f619929c1b756597b2232a9b0c368263fa2a2ca7b479",
    "5ea157b4bc274cdfbb1b68e91eec4e48f3e9c6eff986b8ffe0a97a003e741a5c",
    137, 136,
  )],
  ["shared-dat001-l05-p001", introductionState(
    "80435c9fdce4a04c5f52a46b6c5acc027c56aed18d6d344cb0a11bc0074c1cc3",
    "4cda04af694d4c9855be5f1ca1bbf1eddb85be3e43d37443fec423af4d96660e",
    137, 136,
  )],
  ["shared-dat001-l06-p001", introductionState(
    "2b0d86e3c4ee998afb6d32c36ed439a5d3fe6edc54582d087af7515209a65a44",
    "ad5c16ffdd03a2d6cb6064ca036f0bfb0fd5396c19fc148b3c6ca6ced476a719",
    137, 136,
  )],
  ["shared-dat001-l07-p001", introductionState(
    "46c0930fc5524e3ab328eda2617c2e2ad51571485686eb47366b9c29360f1db7",
    "86f9439589ba7d2fc8951d1c4c492e78ac6a5bc90d39ce6cb5654ade66e1c389",
    137, 136,
  )],
  ["shared-dat001-l08-p001", introductionState(
    "264c8edc6b79be0f8dd0d07cd0c2cf6ef57441098f49fe7c43033d59822a0017",
    "9f3fe126f8b4b7c1566b928a0be6b810c55d2cbfb443ea3a2801e5f2163b0a75",
    137, 136,
  )],
  ["shared-dat001-l08-p033", introductionState(
    "a4ba90ada3600559ed380f3e60f8d5cc22001d66f12bf26cb45f0551e5c84241",
    "037b3756f92c4bd75c08e37baba49a79ebe4e2aa8074e6ae8f5a577ce8fae347",
    75, 52,
  )],
  ["shared-geo001-l01-p001", introductionState(
    "3034f4bb5df7a2033a57aacf8de5ba1cbda5add4c2d30a7987bac0769403b226",
    "78eb45df6b2703589d43e5cd55bf2a2cf6e8f5b079ddee936496b7c37267779a",
    142, 126,
  )],
  ["shared-geo001-l02-p001", introductionState(
    "22be94cd34df047f22df3fef94c2bd33f462dd0362779179773a1ca4b7be352c",
    "aad0931e287fd3dd812747a4b9660b7e2fcaa63e7f044ba5dcc1f374e9997469",
    142, 129,
  )],
  ["shared-geo001-l03-p001", introductionState(
    "0330daf96c74139beba358ad8d736b10a7054959cec108a34f0c7938991f693e",
    "1c3411765a49b29ac32afcecf26ca6a83f83ef7bf2e3ec5013e46dbc185b4d26",
    142, 129,
  )],
  ["shared-geo001-l04-p001", introductionState(
    "7a29b998baf7138c5e66a159f9d90bf4cee13cd7eacaffa85ac001dc8ca636f6",
    "d997bc57f796abd3eeec2675099d778219a86c2e88d5dde48424e4bc1a0a39c6",
    142, 129,
  )],
  ["shared-geo001-l05-p001", introductionState(
    "2db8cba32a5dcdfa38e423dad6bb00905c1662e98b063248daf4e5f4df725900",
    "2592fb45e7c5e53b19b0d75f4ab879f4ffe6c74b0daa0c277e329c18ba6ad338",
    142, 134,
  )],
  ["shared-geo001-l06-p001", introductionState(
    "8997176bb8c1f3e68a8011ee98f132ece217c881b2407b90b42ea4067de49c58",
    "9d7fd321a4bddecf3ca1f7d8f28eb207bccfe7120edd788e8e75ab341fa50426",
    142, 129,
  )],
  ["shared-geo001-l07-p001", introductionState(
    "9aafb8a470b5e67f4254b671696940c6fd53be258f517dd6b97abfa511e76430",
    "ddaa204826d54484d2bbfb7087a1e7c5bb23d0a355e5d245d41829443dabab83",
    142, 129,
  )],
  ["shared-geo001-l08-p001", introductionState(
    "989054ceccc2db4073649a718f2bdecb15a8d692dfeb08ac6214b0d4779c40c2",
    "e7cd74449cbac3945808fed98b741222b7d3120df10a421ca2924d2eac20feb2",
    142, 132,
  )],
  ["shared-geo001-l09-p001", introductionState(
    "ba182c76d5340726350a1d9bc1e4f991ae4684e648ae7d18f6324b2a07dd2137",
    "cc8d6939b0be95bc721c7c3e11bfda8999a4702e6bfba94bdbb6cf088a6706a0",
    142, 139,
  )],
  ["shared-geo001-l10-p001", introductionState(
    "6cf6aa58e01c4562531e3c0a642b092f548cd7e89e579579e34cb42ad1bc9c5f",
    "718075e025d79b9004154b519ac2750a7dfa4a6f6ad644d25f6c68f3278b9cd7",
    142, 142,
  )],
  ["shared-geo001-l11-p001", introductionState(
    "611b7a7018000ee8830dc73d579e96b9b54ac66c0fac05225edb8bea080afc1c",
    "355723f2ddb69720876872d263eed02938c64f8d85c314b3c5cbce6915b6e25c",
    142, 129,
  )],
  ["shared-geo001-l12-p001", introductionState(
    "d78aa1ca3861e508b49c0a2d265bbaa1284917f7e7d2cdd25ba8d46aec0d3a07",
    "6456957825341abfa61e27bcb898a2d684ffd07990a6fbc5ce5a449d40bf0be9",
    142, 129,
  )],
  ["shared-nms002-l01-p001", introductionState(
    "714ecfc1cca2d49766c43c107337c7ef1996122d40073721ee67529cf89f9dd3",
    "cc91476450cb0002047933d641835563e1864ea1c493f82953b1d8cb0467c704",
    113, 136,
  )],
  ["shared-nms002-l02-p001", introductionState(
    "1985e363a5f283bfde0c9e48718a97d49a055b583220525c8e6ed1e20e6b1b42",
    "34773c0fa0638b169bb0b49edf560a78dec190e12c3edae8fc4bbfd44dc7e49f",
    113, 136,
  )],
]);

export function findIntroductionReducedMotion(animationId: string, sourceSha256: string) {
  const introduction = introductions.get(animationId);
  return introduction?.state.sourceSha256 === sourceSha256 ? introduction : undefined;
}
