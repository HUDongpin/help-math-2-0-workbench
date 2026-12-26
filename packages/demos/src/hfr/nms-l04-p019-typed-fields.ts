import {apply, ButtonObj, MovieClip, TextFieldObj, type DisplayObject, type Runtime} from "./display";
import {ASFunction} from "./avm";
import type {HostCall, PageData, StreamInfo} from "./types";
import {selectHostFeedback} from "../g678-advanced-manual/host-feedback-selector";

const sources = [
  {
    "animationId": "shared-nms002-l04-p019",
    "sourceSha256": "31da8909d103b7d1116115f119e50542d0cd282b3aa4d8d0a926fabd1127f909",
    "dataSha256": "a161fef0735136740b89e8890f273b86a450ec4d6ddb009db3510c40d63b6da4",
    "errorPrefix": "NMS_L04_P019",
    "main": {
      "charId": 150,
      "depth": 3,
      "holdFrame": 210
    },
    "field": {
      "number": 1,
      "name": "Entry_n",
      "characterId": 36,
      "depth": 25
    },
    "submit": {
      "name": "Sub_BTN",
      "charId": 35,
      "depth": 21
    },
    "wrong": {
      "name": "Wrong_Feed1",
      "charId": 51,
      "depth": 26
    },
    "right": [
      {
        "name": "Mc_Right_Feed1",
        "characterId": 97,
        "depth": 46,
        "frames": 27
      },
      {
        "name": "Mc_Right_Feed2",
        "characterId": 125,
        "depth": 51,
        "frames": 28
      },
      {
        "name": "Mc_Right_Feed3",
        "characterId": 149,
        "depth": 65,
        "frames": 28
      },
      {
        "name": "Mc_Right_Feed4",
        "characterId": 85,
        "depth": 37,
        "frames": 27
      }
    ]
  },
  {
    "animationId": "shared-nms002-l04-p020",
    "sourceSha256": "7b52fc5b40d6dfb4fdecbb13b8ab01a010b9a6869ddb83d233635558fc287f6c",
    "dataSha256": "033cfdaaa5c23b402a48c0ab4500cc46b8decbf0d03641c4b7b537c9484ac78d",
    "errorPrefix": "NMS_L04_P020",
    "main": {
      "charId": 150,
      "depth": 3,
      "holdFrame": 153
    },
    "field": {
      "number": 1,
      "name": "Entry_d",
      "characterId": 36,
      "depth": 30
    },
    "submit": {
      "name": "Sub_BTN",
      "charId": 34,
      "depth": 23
    },
    "wrong": {
      "name": "Wrong_Feed1",
      "charId": 51,
      "depth": 31
    },
    "right": [
      {
        "name": "Mc_Right_Feed1",
        "characterId": 97,
        "depth": 51,
        "frames": 27
      },
      {
        "name": "Mc_Right_Feed2",
        "characterId": 125,
        "depth": 56,
        "frames": 28
      },
      {
        "name": "Mc_Right_Feed3",
        "characterId": 149,
        "depth": 70,
        "frames": 28
      },
      {
        "name": "Mc_Right_Feed4",
        "characterId": 85,
        "depth": 42,
        "frames": 27
      }
    ]
  }
] as const;

const p016Source = {
  "animationId": "shared-nms002-l02-p016",
  "sourceSha256": "b12976880eb12956d4ee758276b06b725fe2efc89f72c0c1e26c5b0c33d04edd",
  "dataSha256": "600af2e90ce36f3d94295e515082f9c0ab6c792006e99ffa34471442723251a6",
  "main": {
    "charId": 194,
    "depth": 3,
    "holdFrame": 176
  },
  "fields": [
    {
      "number": 1,
      "name": "txtIP_1",
      "characterId": 161,
      "depth": 20
    },
    {
      "number": 2,
      "name": "txtIP_2",
      "characterId": 162,
      "depth": 21
    }
  ]
} as const;

const algL06P029Source = {
  "animationId": "shared-alg001-l06-p029",
  "sourceSha256": "cbfd012d0aff11544a252c9e2852dff30d408c634aa2a805eb0837933c3370d4",
  "dataSha256": "9f80efeb538f92311606ba5ba7a5c569e1a3ec920d07b9697e5994871339b316",
  "main": {
    "charId": 185,
    "depth": 3,
    "holdFrame": 145
  },
  "fields": [
    {
      "number": 1,
      "name": "Entry_txt",
      "characterId": 180,
      "depth": 77
    }
  ]
} as const;

const nmsL12P007Source = {
  animationId: "shared-nms002-l12-p007",
  sourceSha256: "e2924e461985daed7bab7b21e318144b41cb39f78d07b0b16177eef7a5485577",
  dataSha256: "b2c6b8366276880753e419f50dfe9b596a87a3df163c2486cd326c0e4d08ce9e",
  main: {charId: 268, depth: 4, firstFrame: 163, lastFrameExclusive: 418},
  direct: {number: 1, name: null, variable: "display", characterId: 29, depth: 8, inputMode: "text"},
  nested: {
    firstFrame: 287, parentCharId: 96, parentDepth: 2,
    field: {number: 1, name: null, variable: "display", characterId: 29, depth: 7, inputMode: "text"},
  },
} as const;

const nmsL12CalculatorSources = [
  {
    "animationId": "shared-nms002-l12-p012",
    "sourceSha256": "3de1bba6eeb9ea47a92ffe0d5fe6e8f7d0c708a6972db3043dc2145ad485539e",
    "dataSha256": "1cbead74d8e3d0c76fef6de7c749c859ed28700d3d40ba3eb58b40a6d5c7b882",
    "main": {
      "charId": 101,
      "depth": 3,
      "firstFrame": 122
    },
    "fields": [
      {
        "number": 1,
        "name": null,
        "variable": "display",
        "characterId": 21,
        "depth": 28
      }
    ]
  },
  {
    "animationId": "shared-nms002-l12-p016",
    "sourceSha256": "e3b2fb0eb19821bf18a46d34b77592b207274d375466c1cefaeadcd34129845c",
    "dataSha256": "73656c0acc0bdc6374f70fedc6f8a89f25bc5e4edb05815b3038e97608072a7f",
    "main": {
      "charId": 111,
      "depth": 3,
      "firstFrame": 866
    },
    "fields": [
      {
        "number": 1,
        "name": null,
        "variable": "display",
        "characterId": 25,
        "depth": 33
      }
    ]
  }
] as const;

const nmsL11P004Source = {
  animationId: "shared-nms002-l11-p004",
  sourceSha256: "2fdeb9d4634ff7bf7a1343e9eae6ec69b6ddcb7d7ee0fd8e3e8417419576acef",
  dataSha256: "5df62a154408da2be9263a13679a40408437a18047fc225a582ddcdbbfba10f6",
  main: {charId: 247, depth: 1, firstFrame: 1018, lastFrame: 1115},
  field: {number: 1, name: null, variable: "display", characterId: 184, depth: 94, inputMode: "text"},
} as const;

const nmsL03P024Source = {
  "animationId": "shared-nms002-l03-p024",
  "sourceSha256": "2c1fcf75f24042c471f98bedf5adcac7f80a7fe7a5050796c0467b46a4b37db9",
  "dataSha256": "3e9fb68b2f3e67eda31903e54263cb8dcf8d402f3e3a092967a6de86f33c11cc",
  "main": {
    "charId": 59,
    "depth": 2,
    "holdFrame": 200
  },
  "fields": [
    {
      "number": 1,
      "name": "Entry_n",
      "characterId": 33,
      "depth": 30
    },
    {
      "number": 2,
      "name": "Entry_d",
      "characterId": 34,
      "depth": 31
    }
  ]
} as const;

// The original Close jumps into the visible CANS answer before the next source tick.
export function nmsL03P024HeldClose(runtime: Runtime, dataHash: string | null, button: DisplayObject): MovieClip | null {
  const {animationId, sourceSha256, dataSha256, main: placement} = nmsL03P024Source;
  if (runtime.page.placement.animationId !== animationId || runtime.page.source.sha256 !== sourceSha256 ||
      dataHash !== dataSha256 || !(button instanceof ButtonObj) || button.rt !== runtime ||
      button.charId !== 44 || button.depth !== 1 || button.name !== "BtnClose" || button.removed ||
      !button.ancestorsVisible() || button.def !== runtime.page.dictionary[44]) return null;
  const feedback = button.parentClip;
  if (!feedback || feedback.charId !== 48 || feedback.depth !== 32 || feedback.name !== "Wrong_Feed1" ||
      feedback.frame !== 15 || feedback.playing || feedback.children.get(1) !== button) return null;
  const main = feedback.parentClip;
  if (!main || main !== runtime.page_?.children.get(placement.depth) || main.name !== "animation" ||
      main.charId !== placement.charId || main.children.get(32) !== feedback || main.frame !== placement.holdFrame ||
      main.playing || runtime.Global.get("quizSection") !== true) return null;
  return main;
}

export function presentNmsL03P024Close(runtime: Runtime, dataHash: string | null, button: DisplayObject,
    isCurrent: () => boolean, release: () => boolean, redraw: () => void): void {
  const main = nmsL03P024HeldClose(runtime, dataHash, button);
  if (!main || !isCurrent()) return;
  const tick = runtime.tickCount, errors = runtime.errors.length;
  if (!release() || !isCurrent() || runtime.tickCount !== tick || runtime.errors.length !== errors ||
      main.removed || main.frame !== 201 || !main.playing || main.children.has(30) || main.children.has(31) ||
      runtime.Global.get("quizSection") !== false) return;
  const numerator = main.children.get(32), denominator = main.children.get(33);
  if (numerator instanceof TextFieldObj && numerator.charId === 56 && numerator.ancestorsVisible() &&
      denominator instanceof TextFieldObj && denominator.charId === 57 && denominator.ancestorsVisible()) redraw();
}

export function nmsL04TypedSourceFor(key: string, source: string) {
  return sources.find(profile => profile.animationId === key && profile.sourceSha256 === source);
}

const datL01P046Source = {
  animationId: "shared-dat001-l01-p046",
  sourceSha256: "7ad8d9da3bc20ace17a6de306418d290cbdc315d1b9fd2e5b76588e22d7f4bf4",
  dataSha256: "6ca6d3d8dffcc8954297e61a2edaeed2f769cdf56eb75e572d719ac7465c8007",
  main: {charId: 538, depth: 2},
  stages: [
    {frame: 672, fields: [
      {number: 1, name: "txtZE", characterId: 310, depth: 376},
      {number: 2, name: "txtON", characterId: 312, depth: 381},
      {number: 3, name: "txtTW", characterId: 313, depth: 382},
      {number: 4, name: "txtGT", characterId: 314, depth: 383},
      {number: 5, name: "txtTL", characterId: 315, depth: 384},
    ]},
    {frame: 674, fields: [
      {number: 1, name: "txtZE", characterId: 477, depth: 393},
      {number: 2, name: "txtON", characterId: 478, depth: 394},
      {number: 3, name: "txtTW", characterId: 479, depth: 395},
      {number: 4, name: "txtGT", characterId: 480, depth: 396},
      {number: 5, name: "txtTL", characterId: 481, depth: 397},
    ]},
  ],
} as const;

const geoL02P025Source = {
  "animationId": "shared-geo001-l02-p025",
  "sourceSha256": "e6ca1951432dafb1b6b5fe80d1f4101c75a68f36946adefafc6dbf19b5334d30",
  "dataSha256": "e39117d2115faf778782de92ecf21a17a71cb7256b93b1afba53348018e270d0",
  "main": {
    "charId": 215,
    "depth": 2,
    "firstFrame": 340
  },
  "fields": [
    {
      "number": 1,
      "name": "txtAns1",
      "characterId": 183,
      "depth": 27
    },
    {
      "number": 4,
      "name": "txtAns4",
      "characterId": 175,
      "depth": 19
    },
    {
      "number": 7,
      "name": "txtAns7",
      "characterId": 186,
      "depth": 34
    },
    {
      "number": 8,
      "name": "txtAns8",
      "characterId": 193,
      "depth": 49
    },
    {
      "number": 10,
      "name": "txtAns10",
      "characterId": 172,
      "depth": 16
    }
  ]
} as const;

const geoL10P032Source = {
  animationId: "shared-geo001-l10-p032",
  sourceSha256: "b3263eb96450faf01df213b4674fd397f57af8834ad42f5a886443c2a07d0e71",
  dataSha256: "4e2b8981d152182591a917f51b739dc4f89f4082636217c43fb6e2d798c482d0",
  main: {charId: 402, depth: 4, holdFrame: 1258},
  clear: {name: "BtntxtClick", characterId: 332, depth: 367},
  fields: [{number: 1, name: "txtOP", characterId: 329, depth: 364, inputMode: "text"}],
} as const;

const algL07P009Source = {
  "animationId": "shared-alg001-l07-p009",
  "sourceSha256": "2c0858e617f4bf2a26d412523417f3a5cbee78e378de35847fe9e9d0555003b1",
  "dataSha256": "81576e6a3206e82e40df4f747e17e86d41d67f74015962831da65f41c02ca2ef",
  "main": {
    "charId": 80,
    "depth": 2,
    "holdFrame": 600
  },
  "fields": [
    {
      "number": 1,
      "name": "IP1_txt",
      "characterId": 59,
      "depth": 20,
      "inputMode": "text"
    },
    {
      "number": 2,
      "name": "IP2_txt",
      "characterId": 57,
      "depth": 18,
      "inputMode": "text"
    },
    {
      "number": 3,
      "name": "IP3_txt",
      "characterId": 58,
      "depth": 19,
      "inputMode": "text"
    }
  ]
} as const;
const algL09P016Source = {
  animationId: "shared-alg001-l09-p016",
  sourceSha256: "ced5bd922a1f475c2296b77a547e4db3ef015704c98dbcf5ee10feda4a34dc66",
  dataSha256: "e10f0b8db36f5ad54cf9505a8629eaf712dcb4e3fd21d3ccf2d08f48ca3fcd57",
  main: {charId: 81, depth: 3, holdFrame: 270},
  fields: [
    {number: 1, name: "Entry_n", characterId: 46, depth: 23},
    {number: 2, name: "Entry_d", characterId: 47, depth: 24},
  ],
  restrict: "0-9",
  maxLength: 3,
} as const;

const algL07P009Restriction = "0-9 / . \\-";

const nmsL05P029Source = {
  animationId: "shared-nms002-l05-p029",
  sourceSha256: "e49b24999bd5301c96684ceee6a479c379c36d8076243fa3de49c5c455c656a6",
  dataSha256: "ea5e9b3f52201edbdc6b07ec9f5ca013e94715ec6848521f2be85f5b0dd9ab0e",
  main: {charId: 114, depth: 3},
  stages: [
    {frame: 388, fields: [
      {number: 1, name: "Entry_n", characterId: 69, depth: 47},
      {number: 2, name: "Entry_d", characterId: 70, depth: 48},
    ]},
    {frame: 551, fields: [
      {number: 1, name: "Entry_1", characterId: 92, depth: 43},
      {number: 2, name: "Entry_2", characterId: 93, depth: 44},
    ]},
  ],
} as const;

const nmsL06P041Source = {
  animationId: "shared-nms002-l06-p041",
  sourceSha256: "0e8d9bed5b90c47334bbc3032c22b9b7f854c17f88117573228f7db4db325270",
  dataSha256: "2220a8ef6289ebea319a4c49c38563575f7da44b8fa8a309c1cafd527ab8e019",
  main: {charId: 531, depth: 3, holdFrame: 744},
  fields: [
    {number: 1, name: "txt_IP_1", characterId: 265, depth: 167, maxLength: 4, inputMode: "decimal"},
    {number: 2, name: "txt_IP_2", characterId: 266, depth: 168, maxLength: 2, inputMode: "decimal"},
    {number: 3, name: "txt_IP_3", characterId: 267, depth: 169, maxLength: 4, inputMode: "decimal"},
    {number: 4, name: "txt_IP_4", characterId: 268, depth: 170, maxLength: 2, inputMode: "decimal"},
    {number: 5, name: "txt_IP_5", characterId: 269, depth: 171, maxLength: 1, inputMode: "decimal"},
    {number: 6, name: "txt_IP_6", characterId: 270, depth: 172, maxLength: 4, inputMode: "decimal"},
    {number: 7, name: "txt_IP_7", characterId: 271, depth: 173, maxLength: 4, inputMode: "decimal"},
    {number: 8, name: "txt_IP_8", characterId: 272, depth: 174, maxLength: 2, inputMode: "decimal"},
  ],
} as const;

const nmsL03P031Source = {
  animationId: "shared-nms002-l03-p031",
  sourceSha256: "cacadbc6e318a8b6e95f8cfd8a02ce343a007cbb15f93db93693b1ebfc12e9c9",
  dataSha256: "b4c805ebafa9b1c93b99640f4e47d9afc4c7ccd6c22daf457ede8c0b59819ed0",
  main: {charId: 191, depth: 2, holdFrame: 795},
  fields: [
    {number: 1, name: "txtFAnsNum", characterId: 158, depth: 56, inputMode: "text"},
    {number: 2, name: "txtFAnsDen", characterId: 159, depth: 57, inputMode: "text"},
    {number: 3, name: "txtDAnsNum", characterId: 160, depth: 58, inputMode: "text"},
    {number: 4, name: "txtDAnsDen", characterId: 161, depth: 59, inputMode: "text"},
    {number: 5, name: "txtLAnsNum", characterId: 165, depth: 63, inputMode: "text"},
    {number: 6, name: "txtLAnsDen", characterId: 166, depth: 64, inputMode: "text"},
  ],
} as const;

const nmsL08P050TypedSource = {
  animationId: "shared-nms002-l08-p050",
  sourceSha256: "d8d920becab34e4568f77dfd5ac5deb1b5fb97e27ba7bee3796804470a34034d",
  dataSha256: "cc895350313f10a533400e0b8cfa8746026693fdf6aa7d99a0a867df759a428f",
  main: {charId: 664, depth: 3},
  stages: [
    {frame: 419, question: "Q1", ratio: 418, enterCharacter: 422, fields: [{number: 1, name: "txtAns", characterId: 423, depth: 180}]},
    {frame: 810, question: "Q4", ratio: 809, enterCharacter: 553, fields: [{number: 1, name: "txtAns", characterId: 554, depth: 180}]},
  ],
} as const;

const p050Q8Answers = [
  {name: "AnsBtn16", characterId: 529, depth: 203},
  {name: "AnsBtn15", characterId: 583, depth: 205},
  {name: "AnsBtn14", characterId: 583, depth: 207},
  {name: "AnsBtn13", characterId: 583, depth: 209},
] as const;
const p050Q8WrongCues = [
  {name: "Mc_Wrong_Feed1", characterId: 469, depth: 260, frameCount: 31},
  {name: "Mc_Wrong_Feed2", characterId: 480, depth: 271, frameCount: 29},
  {name: "Mc_Wrong_Feed3", characterId: 491, depth: 283, frameCount: 28},
] as const;

const p050Q8WrongStreams = [
  {src: "media/stream11_tl469.mp3", firstFrame: 3, lastFrame: 31, lastSample: 51264},
  {src: "media/stream12_tl480.mp3", firstFrame: 2, lastFrame: 29, lastSample: 48960},
  {src: "media/stream13_tl491.mp3", firstFrame: 2, lastFrame: 27, lastSample: 45504},
] as const;
const p050Q8SelectedAudio = new WeakMap<Runtime, {
  page: PageData; root: MovieClip; main: MovieClip; clip: MovieClip; branch: number; stream: StreamInfo;
}>();

export function hasNmsL08P050Q8SpanishFeedback(data: PageData, dataSha256: string): boolean {
  const profile = nmsL08P050TypedSource;
  return data.placement.animationId === profile.animationId && data.source.sha256 === profile.sourceSha256 &&
    data.source.swfVersion === 6 && data.source.bytes === 1105334 && dataSha256 === profile.dataSha256 &&
    data.spanishAudio === "media/spanish.mp3";
}

export function isActiveNmsL08P050Q8WrongStream(runtime: Runtime, clip: MovieClip, stream: StreamInfo): boolean {
  const active = p050Q8SelectedAudio.get(runtime);
  if (!active || active.page !== runtime.page || active.root !== runtime.page_ || active.clip !== clip ||
      active.stream !== stream || runtime.shell.get("intMc_Name") !== active.branch) return false;
  const {root,main,branch} = active;
  const cue = p050Q8WrongCues[branch - 1], track = p050Q8WrongStreams[branch - 1];
  const last = stream.frames.at(-1);
  return !root.removed && root.rt === runtime && root.parentClip === runtime.shell && root.def === runtime.page.root &&
    root.frame === 6 && !root.playing && root.children.get(3) === main &&
    !main.removed && main.rt === runtime && main.parentClip === root && main.def === runtime.page.dictionary[664] &&
    main.frame === 1211 && !main.playing && main.ancestorsVisible() &&
    runtime.Global.get("qLabelName") === "Q8" && runtime.Global.get("quizSection") === true &&
    !clip.removed && clip.rt === runtime && clip.parentClip === main && main.children.get(cue.depth) === clip &&
    clip.charId === cue.characterId && clip.depth === cue.depth && clip.name === cue.name &&
    clip.def === runtime.page.dictionary[cue.characterId] && clip.totalFrames === cue.frameCount &&
    clip.playing && clip.ancestorsVisible() && clip.m.tx === 100 &&
    clip.frame >= track.firstFrame && clip.frame <= track.lastFrame &&
    clip.stream === stream && runtime.streamsByTimeline.get(cue.characterId) === stream &&
    runtime.page.streams.includes(stream) && stream.timeline === cue.characterId && stream.src === track.src &&
    stream.rate === 22050 && stream.frames[0]?.[0] === track.firstFrame && stream.frames[0][1] === 0 &&
    last?.[0] === track.lastFrame && last[1] === track.lastSample;
}

/** The original Q8 release emits disableQuizButton immediately followed by
 * showWrongFeed. Resolve that pair together while the pressed answer is still
 * visible. IndexMI's selected clip runs its own quiz transition. */
export function startNmsL08P050Q8WrongFeedback(runtime: Runtime, call: HostCall, dataSha256: string) {
  const profile = nmsL08P050TypedSource;
  const source = runtime.page.source;
  if (call.kind !== "shell.showWrongFeed" || call.args.length !== 0 || call.tick !== runtime.tickCount ||
      runtime.page.placement.animationId !== profile.animationId || source.sha256 !== profile.sourceSha256 ||
      source.bytes !== 1105334 || source.swfVersion !== 6 || dataSha256 !== profile.dataSha256) return null;

  const root = runtime.page_, main = root?.children.get(profile.main.depth);
  if (!root || root.removed || root.rt !== runtime || root.parentClip !== runtime.shell ||
      root.depth !== 1 || root.def !== runtime.page.root || root.frame !== 6 || root.playing ||
      !(main instanceof MovieClip) || main.removed || main.rt !== runtime || main.parentClip !== root ||
      main.charId !== profile.main.charId || main.name !== "animation" || main.def !== runtime.page.dictionary[664] ||
      main.frame !== 1211 || main.playing || !main.ancestorsVisible() ||
      runtime.Global.get("quizSection") !== true || runtime.Global.get("qLabelName") !== "Q8") return null;

  const [disable, wrong] = runtime.hostLog.slice(-2);
  const actor = runtime.focus, count = runtime.Global.get("correctSelect");
  if (disable?.length !== 2 || disable[0] !== call.tick || disable[1] !== "shell.disableQuizButton" ||
      wrong?.length !== 2 || wrong[0] !== call.tick || wrong[1] !== call.kind ||
      runtime.mouse.down || runtime.pressed !== null || !runtime.hitTestFn ||
      !(actor instanceof ButtonObj) || actor.charId !== 583 ||
      runtime.topClickableAt(runtime.mouse.x, runtime.mouse.y) !== actor ||
      !Number.isSafeInteger(count) || count < 0 || count >= 6) return null;

  const owned = (object: DisplayObject | undefined, spec: {name: string; characterId: number; depth: number}) =>
    object && !object.removed && object.rt === runtime && object.parentClip === main &&
    object.name === spec.name && object.charId === spec.characterId &&
    object.def === runtime.page.dictionary[spec.characterId] && object.depth === spec.depth &&
    main.childByName(spec.name) === object;
  const answers = p050Q8Answers.flatMap(spec => {
    const answer = main.children.get(spec.depth);
    return answer instanceof ButtonObj && owned(answer, spec) && answer.ratio === 1210 &&
      answer.ancestorsVisible() && answer.get("enabled") !== false ? [answer] : [];
  });
  if (answers.length !== p050Q8Answers.length || !answers.includes(actor)) return null;
  const hint = main.children.get(211);
  if (!(hint instanceof ButtonObj) || !owned(hint, {name: "NMHBtn", characterId: 14, depth: 211}) ||
      hint.ratio !== 1210) return null;

  const cues = p050Q8WrongCues.flatMap(spec => {
    const clip = main.children.get(spec.depth);
    return clip instanceof MovieClip && owned(clip, spec) &&
      clip.totalFrames === spec.frameCount && clip.frame === 1 && !clip.playing ? [clip] : [];
  });
  if (cues.length !== p050Q8WrongCues.length) return null;

  for (const answer of answers) {
    answer.set("enabled", false);
    answer.set("_visible", false);
  }
  hint.set("enabled", false);
  const selected = selectHostFeedback("wrong", Math.floor(runtime.random() * p050Q8WrongCues.length));
  const clip = cues[selected.branchIndex - 1];
  runtime.shell.set("intMc_Name", selected.branchIndex);
  clip.set("_visible", true);
  clip.gotoCmd(2, true);
  clip.set("_x", 5);
  const volumeCursor = runtime.hostLog.length;
  runtime.callMethod(runtime.Global.get("gSound"), "setVolume", [runtime.Global.get("VolLevel")], null);
  const restored = runtime.hostLog[volumeCursor];
  const stream = runtime.streamsByTimeline.get(clip.charId);
  if (hasNmsL08P050Q8SpanishFeedback(runtime.page,dataSha256) && restored?.length === 3 &&
      restored[0] === call.tick && restored[1] === "sound.setVolume" && Number.isFinite(restored[2]) &&
      restored[2] >= 0 && restored[2] <= 100 && stream === clip.stream && stream) {
    p050Q8SelectedAudio.set(runtime,{page:runtime.page,root,main,clip,branch:selected.branchIndex,stream});
  }
  return selected;
}

const geoL11P019AnglePage = "shared-geo001-l11-p019";

type AuthoredAnswerProfile = Readonly<{
  animationId: string;
  sourceSha256: string;
  dataSha256: string;
  main: Readonly<{charId: number; depth: number}>;
  answerWindows: readonly Readonly<{first: number; last: number; fields: readonly FieldBinding[]}>[];
}>;

// Each window names the actual editable field and source owner. Script-owned
// text and read-only display copies continue to use the original canvas.
const authoredAnswerProfiles: readonly AuthoredAnswerProfile[] = [
  {
    animationId: "shared-geo001-l12-p029",
    sourceSha256: "723a1c3bf37caf50cb557049feae4dcb7226c5f847fbad0fa2c7416f3e1e7885",
    dataSha256: "0611b80a2a1e3123c2b47709b93a982be1671f0e5e9e97a30609cc0b5945a2f9",
    main: {charId: 176, depth: 3},
    answerWindows: [{first: 1119, last: 1119, fields: [
      {number: 1, name: "txtAns", characterId: 150, depth: 39, inputMode: "decimal"},
    ]}],
  },
  {
    animationId: "shared-dat001-l05-p004",
    sourceSha256: "0dcb4f42929f51a9d2c519bba7d3ebbbe4f16d8d66d68ce3001c2d9408fb7bd8",
    dataSha256: "e189fcaaaf734ed7be7aa703b0f5b4b34f881803d38a5921636ddbf70e576241",
    main: {charId: 310, depth: 1},
    answerWindows: [{first: 1894, last: 1894, fields: [
      {number: 1, name: "txt_Num_Birth", characterId: 299, depth: 114},
    ]}],
  },
  {
    animationId: "shared-nms002-l10-p039",
    sourceSha256: "98b376d40505af013b450966b7173751d3d4b089ceb03a91112a51e80f6d9306",
    dataSha256: "48f54038a5a30005258817ed94da001b6cada7e9e7d87d22265ff6c152db18c2",
    main: {charId: 560, depth: 3},
    answerWindows: [{first: 772, last: 900, fields: [
      {number: 1, name: "txt_IP_1", characterId: 296, depth: 165, inputMode: "text"},
      {number: 2, name: "txt_IP_2", characterId: 299, depth: 168, inputMode: "text"},
      {number: 3, name: "txt_IP_3", characterId: 295, depth: 164, inputMode: "text"},
      {number: 4, name: "txt_IP_4", characterId: 298, depth: 167, inputMode: "text"},
      {number: 5, name: "txt_IP_5", characterId: 294, depth: 163, inputMode: "text"},
      {number: 6, name: "txt_IP_6", characterId: 297, depth: 166, inputMode: "text"},
      {number: 7, name: "txt_IP_7", characterId: 293, depth: 162, inputMode: "text"},
      {number: 8, name: "txt_IP_8", characterId: 292, depth: 161, inputMode: "text"},
    ]}],
  },
  {
    animationId: "shared-nms002-l01-p031",
    sourceSha256: "3ac14a522b818900e75c202e149d29e613844b61b68edb2b2d4cc82c7051a77e",
    dataSha256: "45b6cace5fc2139e7d40644adfbdb892bf844f926cee93b26e673d1677436fd6",
    main: {charId: 374, depth: 3},
    answerWindows: [
      {first: 542, last: 542, fields: [{number: 1, name: "IP_txt", characterId: 108, depth: 511}]},
      {first: 544, last: 544, fields: [{number: 2, name: "IP_txt", characterId: 347, depth: 511}]},
      {first: 546, last: 546, fields: [{number: 3, name: "IP_txt", characterId: 360, depth: 511}]},
      {first: 548, last: 548, fields: [{number: 4, name: "IP_txt", characterId: 369, depth: 511}]},
    ],
  },
  {
    animationId: geoL11P019AnglePage,
    sourceSha256: "b9f5c73e37719276f3283e687d0a1945c70088c997bd20024380363dc2ee09ec",
    dataSha256: "2af142e756427d42c71eeee2eb19b6a1b492388d3abbeff9adc2e1689044919e",
    main: {charId: 121, depth: 2},
    answerWindows: [{first: 263, last: 263, fields: [
      {number: 1, name: null, variable: "AInput", characterId: 93, depth: 54, inputMode: "text"},
    ]}],
  },
];

function authoredAnswerProfileFor(key: string, source: string) {
  return authoredAnswerProfiles.find(profile => profile.animationId === key && profile.sourceSha256 === source);
}

export function nmsTypedSourceFor(key: string, source: string) {
  return nmsL04TypedSourceFor(key, source) ?? authoredAnswerProfileFor(key, source) ??
    [p016Source, algL06P029Source, nmsL12P007Source, ...nmsL12CalculatorSources, nmsL11P004Source, nmsL03P024Source, geoL02P025Source, datL01P046Source, geoL10P032Source, algL07P009Source, algL09P016Source, nmsL05P029Source, nmsL06P041Source, nmsL03P031Source, nmsL08P050TypedSource].find(profile => profile.animationId === key && profile.sourceSha256 === source);
}

type Field = Readonly<{
  object: TextFieldObj;
  number: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 10;
  value: string;
  editable: boolean;
  rect: readonly [number, number, number, number];
  fontHeight: number;
  inputMode?: "text" | "decimal";
}>;

type FieldBinding = Readonly<{number: Field["number"]; characterId: number; depth: number; inputMode?: Field["inputMode"]; maxLength?: number}> &
  (Readonly<{name: string}> | Readonly<{name: null; variable: "display" | "AInput"}>);

function fieldAt(main: MovieClip, binding: FieldBinding, inspectHidden = false): Field | null {
  const object = binding.name === null ? main.children.get(binding.depth) : main.childByName(binding.name);
  if (!(object instanceof TextFieldObj) || object.removed || (!inspectHidden && !object.ancestorsVisible()) ||
      object.parentClip !== main || object.rt !== main.rt ||
      object.charId !== binding.characterId || object.depth !== binding.depth ||
      object.def !== main.rtx.page.dictionary[binding.characterId] ||
      object.def.kind !== "edittext" || object.def.readOnly !== false || object.html ||
      (binding.name === null && object.variable !== binding.variable)) return null;
  const bounds = object.def.bounds;
  if (!bounds || ![bounds.xmin,bounds.xmax,bounds.ymin,bounds.ymax].every(Number.isFinite)) return null;
  const matrix = object.worldMatrix();
  const corners = [
    apply(matrix,bounds.xmin,bounds.ymin), apply(matrix,bounds.xmin,bounds.ymax),
    apply(matrix,bounds.xmax,bounds.ymin), apply(matrix,bounds.xmax,bounds.ymax),
  ];
  const x = corners.map(([value]) => value / 20), y = corners.map(([,value]) => value / 20);
  const left = Math.min(...x), top = Math.min(...y), width = Math.max(...x) - left, height = Math.max(...y) - top;
  const fontHeight = object.def.fontHeight * Math.hypot(matrix.c,matrix.d) / 20;
  if (![left,top,width,height,fontHeight].every(Number.isFinite) || width <= 0 || height <= 0 || fontHeight <= 0) return null;
  return {object, number:binding.number, value:object.textValue, editable:object.get("selectable") !== false && object.get("type") !== "dynamic",
    rect:[left,top,width,height],fontHeight,...(binding.inputMode ? {inputMode:binding.inputMode} : {})};
}

// Only one authored P007 field exists at a time. The f287 replacement is a
// different text object, with its own scope and source variable.
function readNmsL12P007Field(runtime: Runtime, main: MovieClip): Field | null {
  const profile = nmsL12P007Source, root = runtime.page_;
  if (root.removed || root.def !== runtime.page.root || root.frame !== 6 || root.playing ||
      main.parentClip !== root || main.rt !== runtime || main.def !== runtime.page.dictionary[profile.main.charId] ||
      main.frame < profile.main.firstFrame || main.frame >= profile.main.lastFrameExclusive) return null;
  let parent = main;
  let binding: FieldBinding = profile.direct;
  if (main.frame >= profile.nested.firstFrame) {
    const nested = main.children.get(profile.nested.parentDepth);
    if (!(nested instanceof MovieClip) || nested.parentClip !== main || nested.rt !== runtime || nested.removed ||
        nested.charId !== profile.nested.parentCharId || nested.depth !== profile.nested.parentDepth ||
        nested.def !== runtime.page.dictionary[profile.nested.parentCharId] || nested.sourceNameExplicit !== false) return null;
    parent = nested;
    binding = profile.nested.field;
  }
  const field = fieldAt(parent,binding);
  return field && field.object.sourceNameExplicit === false && field.object.def.noSelect === false &&
    field.object.def.password === false ? field : null;
}

// The source angle at #93 overlaps the panel's read-only #95 AInput readout.
function geoL11P019AngleReadout(runtime: Runtime, main: MovieClip): TextFieldObj | null {
  const panel = main.children.get(59);
  if (!(panel instanceof MovieClip) || panel.parentClip !== main || panel.rt !== runtime ||
      panel.charId !== 113 || panel.name !== "RotatePanel" || panel.def !== runtime.page.dictionary[113] ||
      panel.frame !== 35 || panel.playing || !panel.ancestorsVisible() ||
      !(main.get("CleanXY") instanceof ASFunction)) return null;
  const readout = panel.children.get(2);
  return readout instanceof TextFieldObj && readout.rt === runtime && readout.parentClip === panel &&
    readout.charId === 95 && readout.def === runtime.page.dictionary[95] && readout.ancestorsVisible() &&
    readout.def.readOnly === true && readout.variable === "AInput" ? readout : null;
}

function writeTypedAnswer(field: Field, value: string): boolean {
  const object = field.object, runtime = object.rtx;
  if (runtime.page.placement.animationId !== geoL11P019AnglePage) {
    return object.setLocalVirtual("text",value);
  }
  const main = object.parentClip;
  const readout = main && geoL11P019AngleReadout(runtime,main);
  if (!main || !readout || !object.setLocalVirtual("text",value)) return false;
  // Reuse the author's coordinate cleanup before letting Go read the angle.
  runtime.safe(() => runtime.callMethod(main,"CleanXY",[],null));
  return readout.setLocalVirtual("text",value);
}

function readAuthoredAnswerFields(runtime: Runtime, main: MovieClip, profile: AuthoredAnswerProfile): readonly Field[] {
  const root = runtime.page_;
  const window = profile.answerWindows.find(({first,last}) => main.frame >= first && main.frame <= last);
  if (!window || main.playing || root.removed || root.rt !== runtime || root.def !== runtime.page.root ||
      root.frame !== 6 || root.playing || main.parentClip !== root ||
      main.def !== runtime.page.dictionary[profile.main.charId]) return [];
  if (profile.animationId === geoL11P019AnglePage && !geoL11P019AngleReadout(runtime,main)) return [];

  const fields: Field[] = [];
  for (const binding of window.fields) {
    const field = fieldAt(main,binding);
    if (!field || field.object.def.noSelect !== false || field.object.def.password !== false) continue;
    const [x,y,width,height] = field.rect;
    if (x + width <= 0 || y + height <= 0 || x >= runtime.page.stage.width || y >= runtime.page.stage.height) continue;
    fields.push(field);
  }
  return fields;
}

export function readNmsTypedFields(runtime: Runtime): readonly Field[] {
  const profile = nmsTypedSourceFor(runtime.page.placement.animationId,runtime.page.source.sha256);
  if (!profile) return [];
  const main = runtime.page_?.childByName("animation");
  if (!(main instanceof MovieClip) || main.removed || main.charId !== profile.main.charId || main.depth !== profile.main.depth) return [];
  if ("answerWindows" in profile) return readAuthoredAnswerFields(runtime,main,profile);
  if (profile.animationId === nmsL12P007Source.animationId) {
    const field = readNmsL12P007Field(runtime,main);
    return field ? [field] : [];
  }
  let bindings: readonly FieldBinding[];
  let p050Stage: (typeof nmsL08P050TypedSource.stages)[number] | undefined;
  if ("stages" in profile) {
    const stage = profile.stages.find(stage => stage.frame === main.frame);
    if (!stage || main.playing || main.def !== runtime.page.dictionary[profile.main.charId]) return [];
    bindings = stage.fields;
    if (profile === nmsL08P050TypedSource && "question" in stage) p050Stage = stage;
  } else {
    if ("firstFrame" in profile.main) {
      if (main.frame < profile.main.firstFrame ||
          ("lastFrame" in profile.main && (main.frame > profile.main.lastFrame || !main.playing))) return [];
    } else if (main.frame !== profile.main.holdFrame || main.playing || runtime.Global.get("quizSection") !== true) return [];
    bindings = "fields" in profile ? profile.fields : [profile.field];
  }
  const p031Entry = profile === nmsL03P031Source;
  const firstCheck = p031Entry ? runtime.Global.get("firstCheck") : null;
  if (profile === algL09P016Source || profile === nmsL05P029Source || profile === nmsL06P041Source || p031Entry || p050Stage) {
    const root = runtime.page_;
    if (root.removed || root.rt !== runtime || root.parentClip !== runtime.shell ||
        root.name !== "animation_mc" || root.depth !== 1 || root.def !== runtime.page.root ||
        root.frame !== 6 || root.playing || main.parentClip !== root || main.rt !== runtime ||
        main.sourceNameOrigin !== "timeline" || main.def !== runtime.page.dictionary[profile.main.charId]) return [];
  }
  if (profile === nmsL05P029Source &&
      (main.ratio !== 5 || main.scriptMoved || runtime.Global.get("quizSection") !== true)) return [];
  if (profile === nmsL06P041Source &&
      (runtime.page.source.swfVersion !== 6 || runtime.page.source.bytes !== 820587 || main.totalFrames !== 888 ||
       main.ratio !== 5 || main.scriptMoved || !main.ancestorsVisible())) return [];
  if (p031Entry &&
      (typeof firstCheck !== "boolean" || runtime.page.source.swfVersion !== 6 || runtime.page.source.bytes !== 285828 ||
       main.totalFrames !== 796 || main.ratio !== 5 || main.scriptMoved || !main.ancestorsVisible())) return [];
  if (p050Stage) {
    const enter = main.children.get(173);
    if (runtime.page.source.swfVersion !== 6 || runtime.page.source.bytes !== 1105334 ||
        main.totalFrames !== 1453 || main.ratio !== 5 || main.scriptMoved ||
        runtime.Global.get("quizSection") !== true || runtime.Global.get("qLabelName") !== p050Stage.question ||
        !(enter instanceof ButtonObj) || enter.parentClip !== main || enter.rt !== runtime || enter.removed ||
        enter.depth !== 173 || enter.charId !== p050Stage.enterCharacter || enter.name !== "Enter_btn" || enter.ratio !== p050Stage.ratio ||
        enter.def !== runtime.page.dictionary[p050Stage.enterCharacter] || !enter.ancestorsVisible()) return [];
  }
  const stagedTally = profile === datL01P046Source;
  const tallyEntry = stagedTally && runtime.Global.get("enterTally") === true;
  const fields: Field[] = [];
  for (const binding of bindings) {
    const field = fieldAt(main,binding,p031Entry);
    if (!field || profile === algL07P009Source && field.object.get("restrict") !== algL07P009Restriction) return [];
    if (profile === algL09P016Source &&
        (field.object.sourceNameOrigin !== "timeline" || field.object.variable !== "" ||
         field.object.def.noSelect !== false || field.object.def.password !== false ||
         field.object.def.maxLength !== profile.maxLength || field.object.get("restrict") !== profile.restrict)) return [];
    if (profile === geoL10P032Source) {
      const clear = main.children.get(profile.clear.depth);
      if (main.parentClip !== runtime.page_ || main.def !== runtime.page.dictionary[profile.main.charId] ||
          !(clear instanceof ButtonObj) || clear.parentClip !== main || clear.rt !== runtime || clear.removed ||
          clear.name !== profile.clear.name || clear.charId !== profile.clear.characterId ||
          clear.def !== runtime.page.dictionary[profile.clear.characterId] || clear.ancestorsVisible() ||
          runtime.focus !== field.object || !field.editable || field.object.def.password || field.object.variable !== "") return [];
    }
    if (profile === nmsL05P029Source &&
        (field.object.sourceNameOrigin !== "timeline" || field.object.scriptMoved || field.object.variable !== "" ||
         field.object.def.noSelect !== false || field.object.def.password !== false)) return [];
    if (profile === nmsL06P041Source &&
        (field.object.sourceNameOrigin !== "timeline" || field.object.ratio !== 743 || field.object.scriptMoved ||
         field.object.variable !== "" || field.object.def.noSelect !== false || field.object.def.password !== false ||
         field.object.def.maxLength !== binding.maxLength || !(field.object.get("onSetFocus") instanceof ASFunction))) return [];
    if (p050Stage &&
        (field.object.sourceNameOrigin !== "timeline" || field.object.ratio !== p050Stage.ratio || field.object.scriptMoved ||
         field.object.variable !== "" || field.object.def.noSelect !== false || field.object.def.password !== false)) return [];
    if (p031Entry) {
      const object = field.object;
      const expectedVisible = binding.number <= 4 || firstCheck === true;
      if (object.sourceNameOrigin !== "timeline" || object.ratio !== 794 ||
          object.variable !== "" || object.def.noSelect !== false || object.def.password !== false ||
          object.ancestorsVisible() !== expectedVisible) return [];
      if (!expectedVisible) continue;
      fields.push({...field, editable:object.get("type") === "input" && object.get("selectable") === true});
    } else if (stagedTally) {
      if (field.object.def.password || field.object.variable !== "") return [];
      const editable = tallyEntry && field.object.get("type") === "input" && field.object.get("selectable") === true;
      fields.push({...field, editable});
    } else fields.push(field);
  }
  return fields;
}

export function readNmsL04TypedFields(runtime: Runtime): readonly Field[] {
  return nmsL04TypedSourceFor(runtime.page.placement.animationId,runtime.page.source.sha256) ? readNmsTypedFields(runtime) : [];
}

type CurrentInput = Readonly<{runtime: Runtime; enabled: boolean; language: "en" | "es"}>;

export function attachNmsL04TypedFields(host: HTMLElement, current: () => CurrentInput | null, redraw: () => void) {
  const inputs = new Map<TextFieldObj, HTMLInputElement>();
  const focusedTallyEntries = new WeakSet<TextFieldObj>();
  const focusedCoordinateInputs = new WeakSet<HTMLInputElement>();
  const initializedGameFields = new WeakSet<TextFieldObj>();
  let gameFocus: TextFieldObj | null = null;
  let disposed = false;
  function clear() {
    gameFocus = null;
    if (inputs.size === 0) return;
    inputs.clear();
    host.replaceChildren();
  }
  function sync() {
    if (disposed) return;
    const state = current();
    const active = state ? readNmsTypedFields(state.runtime) : [];
    if (!state || !active.length) { clear(); return; }
    for (const [object,input] of inputs) {
      if (active.some(field => field.object === object)) continue;
      input.remove();
      inputs.delete(object);
    }
    const {width:stageWidth, height:stageHeight} = state.runtime.page.stage;
    const coordinateEntry = state.runtime.page.placement.animationId === geoL10P032Source.animationId;
    const fractionEntry = state.runtime.page.placement.animationId === algL09P016Source.animationId;
    const animationId = state.runtime.page.placement.animationId;
    const gameEntry = animationId === nmsL06P041Source.animationId || animationId === "shared-nms002-l10-p039";
    const checkedInputEntry = state.runtime.page.placement.animationId === nmsL03P031Source.animationId ||
      animationId === nmsL08P050TypedSource.animationId ||
      Boolean(authoredAnswerProfileFor(animationId,state.runtime.page.source.sha256));
    for (const field of active) {
      if (gameEntry && !initializedGameFields.has(field.object)) {
        initializedGameFields.add(field.object);
        // DefineEditText provides the initial editable type. Source feedback later sets its own type.
        if (field.object.get("type") === undefined) field.object.set("type", "input");
      }
      let input = inputs.get(field.object);
      if (!input) {
        const object = field.object, instance = state.runtime, element = document.createElement("input");
        element.type = "text";
        element.inputMode = field.inputMode ?? "numeric";
        element.autocomplete = "off";
        element.spellcheck = false;
        element.dataset.hfrTypedField = object.name;
        element.dataset.hfrSourceCharacterId = String(object.charId);
        Object.assign(element.style,{position:"absolute", margin:"0", padding:"0", border:"0", boxSizing:"border-box",
          background:"transparent", color:"transparent", caretColor:"#14334b", fontFamily:"sans-serif"});
        const maxLength = object.def.maxLength;
        if (Number.isSafeInteger(maxLength) && maxLength > 0) element.maxLength = maxLength;
        if (gameEntry) element.addEventListener("focus", event => {
          const latest = current();
          const live = latest?.runtime === instance && readNmsTypedFields(instance).find(item => item.object === object);
          if (!event.isTrusted || !latest?.enabled || !live || !live.editable || !element.isConnected || object.get("type") !== "input") return;
          gameFocus = object;
          if (instance.focus === object) return;
          instance.focus = object;
          instance.safe(() => instance.callMethod(object, "onSetFocus", [], null));
        });
        element.addEventListener("input", event => {
          const latest = current();
          const live = latest?.runtime === instance && readNmsTypedFields(instance).find(item => item.object === object);
          if (!latest || !latest.enabled || !live || !live.editable || !element.isConnected ||
              (gameEntry && (!event.isTrusted || document.activeElement !== element || instance.focus !== object || object.get("type") !== "input")) ||
              (checkedInputEntry && (!event.isTrusted || document.activeElement !== element || element.disabled ||
                inputs.get(object) !== element || !host.contains(element)))) {
            element.value = live ? live.value : "";
            return;
          }
          const value = instance.page.placement.animationId === algL07P009Source.animationId
            ? element.value.replace(/[^0-9 /.-]/gu,"") : element.value;
          const restricted = fractionEntry ? value.replace(/[^0-9]/gu,"").slice(0,algL09P016Source.maxLength) : value;
          if (writeTypedAnswer(live,restricted)) redraw();
          if (element.value !== object.textValue) element.value = object.textValue;
        });
        host.append(element);
        inputs.set(object,element);
        input = element;
      }
      const [left,top,width,height] = field.rect;
      const enabled = state.enabled && field.editable && (!gameEntry || field.object.get("type") === "input");
      const label = coordinateEntry ? (state.language === "es" ? "Coordenadas" : "Coordinates") : field.inputMode === "text" && field.object.variable === "display" ?
        (state.language === "es" ? "Pantalla" : "Display") :
        (state.language === "es" ? `Respuesta ${field.number}` : `Answer ${field.number}`);
      const fractionLabel = field.number === 1
        ? (state.language === "es" ? "Numerador" : "Numerator")
        : (state.language === "es" ? "Denominador" : "Denominator");
      input.setAttribute("aria-label", fractionEntry ? fractionLabel : label);
      input.disabled = !enabled;
      input.style.pointerEvents = enabled ? "auto" : "none";
      input.style.left = `${left / stageWidth * 100}%`;
      input.style.top = `${top / stageHeight * 100}%`;
      input.style.width = `${width / stageWidth * 100}%`;
      input.style.height = `${height / stageHeight * 100}%`;
      input.style.fontSize = `${field.fontHeight / stageHeight * 100}cqh`;
      if (input.value !== field.value) input.value = field.value;
      // The original #332 gives focus again on every coordinate attempt.
      if (coordinateEntry && enabled && input.isConnected && !focusedCoordinateInputs.has(input)) {
        const latest = current();
        if (latest?.runtime === state.runtime && latest.enabled) {
          focusedCoordinateInputs.add(input);
          input.focus({preventScroll:true});
        }
      }
    }
    if (gameEntry) {
      // The original Give Up can explicitly focus the next remaining field.
      const sourceFocus = active.find(field => field.object === state.runtime.focus && field.editable && field.object.get("type") === "input");
      if (!sourceFocus) gameFocus = null;
      else if (state.enabled && sourceFocus.object !== gameFocus) {
        const input = inputs.get(sourceFocus.object);
        if (input?.isConnected && !input.disabled) {
          gameFocus = sourceFocus.object;
          input.focus({preventScroll:true});
        }
      }
    }
    // Both source tally unlocks explicitly focus their first field.
    if (state.enabled && state.runtime.page.placement.animationId === datL01P046Source.animationId) {
      const first = active[0];
      if (first?.editable && first.object === state.runtime.focus && !focusedTallyEntries.has(first.object)) {
        const input = inputs.get(first.object);
        if (input?.isConnected) {
          focusedTallyEntries.add(first.object);
          input.focus({preventScroll:true});
        }
      }
    }
  }
  return {sync, dispose() { disposed = true; clear(); }};
}

/** The legacy middle-school shell activates one of the four reachable clips.
 * The authored submit has already locked its own button and field. */
export function startNmsL04RightFeedback(runtime: Runtime, call: HostCall, seed: number) {
  if (call.kind !== "shell.showRightFeed") return null;
  const profile = nmsL04TypedSourceFor(runtime.page.placement.animationId,runtime.page.source.sha256);
  if (!profile) return null;
  const main = runtime.page_.childByName("animation");
  const submit = main?.isClip ? (main as MovieClip).childByName(profile.submit.name) : null;
  const field = readNmsL04TypedFields(runtime)[0];
  const [disable, right] = runtime.hostLog.slice(-2);
  if (!(main instanceof MovieClip) || main.parentClip !== runtime.page_ || main.charId !== profile.main.charId ||
      main.depth !== profile.main.depth || main.frame !== profile.main.holdFrame || main.playing ||
      runtime.Global.get("quizSection") !== true || call.tick !== runtime.tickCount || call.args.length !== 0 ||
      disable?.length !== 2 || disable[0] !== call.tick || disable[1] !== "shell.disableQuizButton" ||
      right?.length !== 2 || right[0] !== call.tick || right[1] !== call.kind ||
      !(submit instanceof ButtonObj) || submit.parentClip !== main || submit.charId !== profile.submit.charId || submit.depth !== profile.submit.depth ||
      submit.removed || !submit.ancestorsVisible() || submit.get("enabled") !== false ||
      !field || field.editable || field.object.get("type") !== "dynamic") {
    throw Error(profile.errorPrefix + "_SOURCE_SUBMIT_STATE_MISMATCH");
  }
  const selection = selectHostFeedback("right",seed);
  const spec = profile.right.find(entry => entry.name === selection.instanceName);
  const clip = spec && main.childByName(spec.name);
  const wrong = main.childByName(profile.wrong.name);
  if (!spec || !(clip instanceof MovieClip) || clip.parentClip !== main || clip.removed ||
      clip.charId !== spec.characterId || clip.depth !== spec.depth || clip.totalFrames !== spec.frames ||
      clip.frame !== 1 || clip.playing || profile.right.some(entry => {
        const sibling = main.childByName(entry.name);
        return !(sibling instanceof MovieClip) || sibling.playing;
      }) ||
      !(wrong instanceof MovieClip) || wrong.charId !== profile.wrong.charId || wrong.depth !== profile.wrong.depth || wrong.visible || wrong.playing) {
    throw Error(profile.errorPrefix + "_SOURCE_FEEDBACK_STATE_MISMATCH");
  }
  clip.set("_visible",true);
  clip.gotoCmd(2,true);
  clip.set("_x",5);
  runtime.callMethod(runtime.Global.get("gSound"),"setVolume",[runtime.Global.get("VolLevel")],null);
  return selection;
}
