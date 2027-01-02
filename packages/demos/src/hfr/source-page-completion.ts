import type {QuizScore} from '../quiz-record';
import {ASArray} from './avm';
import {MovieClip, type Runtime} from './display';
import type {HfrPageMeta} from './types';
interface SourceObjectEnd {readonly characterId:number; readonly depth:number; readonly frame:number; readonly matrix?:readonly number[]}
interface SourceCompletionProfile {readonly animationId:string;readonly sourceSha256:string;readonly dataSha256:string;readonly compiler:string;readonly metadataFrames:number;readonly frames:number;readonly mainCharacterId:number;readonly mainDepth:number;readonly mainMatrix:readonly number[];readonly questionFrame:number;readonly kind:'main-end'|'rectangle-or-main-end'|'resolved-last-frame'|'blocked-source-threshold';readonly allowPlayingEnd:boolean;readonly solvedCount?:number;readonly actors?:readonly SourceObjectEnd[];readonly rectangle?:SourceObjectEnd;readonly coaches?:readonly SourceObjectEnd[]}
/** Exact existing18 candidates only. Source thresholds and source branch outcomes
 * remain unchanged. This is current-JS played-through state, never mastery. */
export const SOURCE_COMPLETION_PROFILES: readonly SourceCompletionProfile[] = [
  {
    "animationId": "shared-geo001-l09-p030",
    "sourceSha256": "52fd15dc6355a40e38584da9974efe217d2bdc087a643bffa2e03286f514a8b8",
    "dataSha256": "2dc604f6a57569e8e26299f6da102145587e7d1e1d5d207a3ec92f922105126a",
    "compiler": "hfr-compile 0.1.3-candidate",
    "metadataFrames": 361,
    "frames": 361,
    "mainCharacterId": 100,
    "mainDepth": 3,
    "mainMatrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "questionFrame": 360,
    "kind": "blocked-source-threshold",
    "allowPlayingEnd": false
  },
  {
    "animationId": "shared-geo001-l09-p031",
    "sourceSha256": "b420c8b254e144e715f705ba9c528f27ef0ac57ad7f1217bf228bd653660f02d",
    "dataSha256": "e743b077e339b1551fac2d4f68df2579eb1450bda1d198ebd98b30b200c7b421",
    "compiler": "hfr-compile 0.1.3-candidate",
    "metadataFrames": 344,
    "frames": 344,
    "mainCharacterId": 152,
    "mainDepth": 3,
    "mainMatrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "questionFrame": 343,
    "kind": "main-end",
    "allowPlayingEnd": false,
    "solvedCount": 5
  },
  {
    "animationId": "shared-geo001-l11-p036",
    "sourceSha256": "bf2f9dfcf43e236b2bcc2916555688cb2a6fe01e66b6e30b9e94ab421e2e0e81",
    "dataSha256": "a83b7248194934204b9e26e629d1b3f89015d98cb5c4c842d0bc86cd15880420",
    "compiler": "hfr-compile 0.1.3-candidate",
    "metadataFrames": 296,
    "frames": 302,
    "mainCharacterId": 77,
    "mainDepth": 2,
    "mainMatrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "questionFrame": 301,
    "kind": "main-end",
    "allowPlayingEnd": false,
    "solvedCount": 7
  },
  {
    "animationId": "shared-geo001-l11-p037",
    "sourceSha256": "a7ca1d5b286978197f3fe145812394bc0180461c4524ba6557793d4cb93b3f6e",
    "dataSha256": "5939777574589904aa9597d0f6f965610c605981cc643412da8f43188d2f494d",
    "compiler": "hfr-compile 0.1.3-candidate",
    "metadataFrames": 353,
    "frames": 353,
    "mainCharacterId": 175,
    "mainDepth": 4,
    "mainMatrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "questionFrame": 295,
    "kind": "main-end",
    "allowPlayingEnd": false
  },
  {
    "animationId": "shared-geo001-l11-p038",
    "sourceSha256": "e1f089716cfeb573476eb4f6b0c0acf37c7020c1a4b50a7fb5c6c356d884bae6",
    "dataSha256": "a2b9a77dd29a0d9119e3d0a4ad6bf6cd0b1f382829f62b17923eea1d465c7324",
    "compiler": "hfr-compile 0.1.3-candidate",
    "metadataFrames": 168,
    "frames": 168,
    "mainCharacterId": 131,
    "mainDepth": 2,
    "mainMatrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "questionFrame": 168,
    "kind": "resolved-last-frame",
    "allowPlayingEnd": false,
    "actors": [
      {
        "characterId": 73,
        "depth": 62,
        "frame": 3
      }
    ],
    "coaches": [
      {
        "characterId": 76,
        "depth": 85,
        "frame": 1
      },
      {
        "characterId": 78,
        "depth": 87,
        "frame": 1
      }
    ]
  },
  {
    "animationId": "shared-geo001-l11-p039",
    "sourceSha256": "d43aac6fbbff94eb1f3327252313311db0df96b226d87daa130853ac4ef9db84",
    "dataSha256": "bd7eac0c70702873cd437512727b507110e45470b952a9414c97f658fd93b99e",
    "compiler": "hfr-compile 0.1.3-candidate",
    "metadataFrames": 375,
    "frames": 375,
    "mainCharacterId": 234,
    "mainDepth": 4,
    "mainMatrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "questionFrame": 374,
    "kind": "rectangle-or-main-end",
    "allowPlayingEnd": false,
    "solvedCount": 3,
    "actors": [
      {
        "characterId": 61,
        "depth": 52,
        "frame": 2
      },
      {
        "characterId": 62,
        "depth": 56,
        "frame": 2
      },
      {
        "characterId": 63,
        "depth": 60,
        "frame": 2
      }
    ],
    "rectangle": {
      "characterId": 80,
      "depth": 78,
      "frame": 16,
      "matrix": [
        1.1284,
        0,
        0,
        1.1284,
        -5450,
        -1646
      ]
    }
  },
  {
    "animationId": "shared-geo001-l11-p040",
    "sourceSha256": "10a3273381a4528b6108efd73a17295280dee46d5812de69231db5a3500c78c6",
    "dataSha256": "a7f180161a8967eeb6f40d1235ecde2d74a2a316cb1d12a2ea1e2801d4804ebd",
    "compiler": "hfr-compile 0.1.3-candidate",
    "metadataFrames": 324,
    "frames": 324,
    "mainCharacterId": 236,
    "mainDepth": 4,
    "mainMatrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "questionFrame": 323,
    "kind": "rectangle-or-main-end",
    "allowPlayingEnd": false,
    "solvedCount": 3,
    "actors": [
      {
        "characterId": 62,
        "depth": 65,
        "frame": 2
      },
      {
        "characterId": 63,
        "depth": 69,
        "frame": 2
      },
      {
        "characterId": 64,
        "depth": 73,
        "frame": 2
      }
    ],
    "rectangle": {
      "characterId": 60,
      "depth": 58,
      "frame": 22,
      "matrix": [
        1.12868,
        0,
        0,
        1.12868,
        -5460,
        -1638
      ]
    }
  },
  {
    "animationId": "shared-geo001-l11-p041",
    "sourceSha256": "57427dbb3a19b476eda0cb21a02bea0588be15bc61ec070e9cfa695738157ba7",
    "dataSha256": "3c9b5717a08a04d8262841719ee77592bc514c894f60b645405277c343f6b995",
    "compiler": "hfr-compile 0.1.3-candidate",
    "metadataFrames": 358,
    "frames": 358,
    "mainCharacterId": 289,
    "mainDepth": 4,
    "mainMatrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "questionFrame": 356,
    "kind": "rectangle-or-main-end",
    "allowPlayingEnd": false,
    "solvedCount": 4,
    "actors": [
      {
        "characterId": 83,
        "depth": 113,
        "frame": 2
      },
      {
        "characterId": 86,
        "depth": 117,
        "frame": 2
      },
      {
        "characterId": 89,
        "depth": 121,
        "frame": 2
      },
      {
        "characterId": 92,
        "depth": 126,
        "frame": 2
      }
    ],
    "rectangle": {
      "characterId": 75,
      "depth": 98,
      "frame": 25,
      "matrix": [
        1,
        0,
        0,
        1,
        1065,
        55
      ]
    }
  },
  {
    "animationId": "shared-alg001-l12-p034",
    "sourceSha256": "87c858c090331e3b55641cbba6f87dec0ed13dba5a88a079aaa8236b86da4e6d",
    "dataSha256": "15f8ba955106b9f9682ed0d9d385d36ea6dc2a6906de5890e655929db83bb59f",
    "compiler": "hfr-compile 0.1.3-candidate",
    "metadataFrames": 318,
    "frames": 318,
    "mainCharacterId": 166,
    "mainDepth": 3,
    "mainMatrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "questionFrame": 317,
    "kind": "main-end",
    "allowPlayingEnd": false,
    "solvedCount": 10
  },
  {
    "animationId": "shared-alg001-l12-p035",
    "sourceSha256": "f5a7f2468be9e2db5b27611a39cb8ab1883f800caadeab4dcc4b8d141aca1a40",
    "dataSha256": "4a5433c06ab136047c213936b50619b627977fdbd1b7244a46c9fb1543d5cf4b",
    "compiler": "hfr-compile 0.1.3-candidate",
    "metadataFrames": 233,
    "frames": 233,
    "mainCharacterId": 191,
    "mainDepth": 2,
    "mainMatrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "questionFrame": 232,
    "kind": "main-end",
    "allowPlayingEnd": false,
    "solvedCount": 11
  },
  {
    "animationId": "shared-alg001-l12-p037",
    "sourceSha256": "efe957ce9a0d26481e4474c6368fd82c8bf3771714d5b9e880f73a18147960e5",
    "dataSha256": "fb69517cdd26aa65fced3e62929dda6f6b9bdab8f77b7dfdfbe7843e27b2e09a",
    "compiler": "hfr-compile 0.1.3-candidate",
    "metadataFrames": 157,
    "frames": 157,
    "mainCharacterId": 233,
    "mainDepth": 3,
    "mainMatrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "questionFrame": 39,
    "kind": "main-end",
    "allowPlayingEnd": true
  },
  {
    "animationId": "shared-alg001-l12-p038",
    "sourceSha256": "282bc9dcee2a227312fb2e6b046e22c6f2ec88855affb438a7fb3907707cbb69",
    "dataSha256": "da798b3a7f1410af761020e848f9bb12cded47db51d70985c740a339faca7c3d",
    "compiler": "hfr-compile 0.1.3-candidate",
    "metadataFrames": 138,
    "frames": 138,
    "mainCharacterId": 250,
    "mainDepth": 3,
    "mainMatrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "questionFrame": 35,
    "kind": "main-end",
    "allowPlayingEnd": true
  },
  {
    "animationId": "shared-alg001-l12-p039",
    "sourceSha256": "b8f0c0b3ad3d82496e50f4be8dbfabf013f76f212a78195bd395ef156626f9a7",
    "dataSha256": "582fa254a0993eff25772889bd8a26a80ac32eb157dced20533147c974e6e79d",
    "compiler": "hfr-compile 0.1.3-candidate",
    "metadataFrames": 142,
    "frames": 142,
    "mainCharacterId": 250,
    "mainDepth": 3,
    "mainMatrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "questionFrame": 37,
    "kind": "main-end",
    "allowPlayingEnd": true
  },
  {
    "animationId": "shared-geo001-l12-p028",
    "sourceSha256": "42bcb58ea17cd2c6544b17e516a3065ac23cf4664c54562e247c1034341730b5",
    "dataSha256": "3155000d8298c616fbab3f02736f52ea2cdea264b988e7c153a15b28f5e869b3",
    "compiler": "hfr-compile 0.1.3-candidate",
    "metadataFrames": 277,
    "frames": 277,
    "mainCharacterId": 137,
    "mainDepth": 3,
    "mainMatrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "questionFrame": 249,
    "kind": "main-end",
    "allowPlayingEnd": false,
    "solvedCount": 6
  },
  {
    "animationId": "shared-dat001-l03-p029",
    "sourceSha256": "a1e9082da52d06fbcc52c387aa384ab8b3c7c999f875481cf615ba38477a49fa",
    "dataSha256": "eebbec45f3d20b76f590d91736e9e6c0d7be68350658f0441b1fb2bd2d84141f",
    "compiler": "hfr-compile 0.1.3-candidate",
    "metadataFrames": 389,
    "frames": 389,
    "mainCharacterId": 221,
    "mainDepth": 2,
    "mainMatrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "questionFrame": 185,
    "kind": "main-end",
    "allowPlayingEnd": true
  },
  {
    "animationId": "shared-dat001-l03-p034",
    "sourceSha256": "1b83c56d93c9e5b24347aa5ac086843abf53084af2e5a0e813d14f9b58311a49",
    "dataSha256": "6ef960be80cb428124a5b0aa544df37933e9461cb899b5af2f8c573e391d8d16",
    "compiler": "hfr-compile 0.1.3-candidate",
    "metadataFrames": 340,
    "frames": 340,
    "mainCharacterId": 210,
    "mainDepth": 2,
    "mainMatrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "questionFrame": 209,
    "kind": "main-end",
    "allowPlayingEnd": true
  },
  {
    "animationId": "shared-dat001-l03-p037",
    "sourceSha256": "668e9f7acd7677bcde4928d65e4e96a417e4f40f1ccb86e39f38f3172ee873c6",
    "dataSha256": "a8af9cc59fd4994eee5cc8d419102303253da2c033142c56e3d1e8362f6267a8",
    "compiler": "hfr-compile 0.1.3-candidate",
    "metadataFrames": 311,
    "frames": 311,
    "mainCharacterId": 227,
    "mainDepth": 2,
    "mainMatrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "questionFrame": 203,
    "kind": "main-end",
    "allowPlayingEnd": true
  },
  {
    "animationId": "shared-dat001-l03-p044",
    "sourceSha256": "f9fa378dae32f2e88abab12d898cf5b1dabbb83f0653b95436103dd65a4ee6ff",
    "dataSha256": "99db24008b0f634a8326dbb103be4563bad83ae1640d630775584736cc0e6c4c",
    "compiler": "hfr-compile 0.1.3-candidate",
    "metadataFrames": 374,
    "frames": 374,
    "mainCharacterId": 214,
    "mainDepth": 2,
    "mainMatrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "questionFrame": 136,
    "kind": "main-end",
    "allowPlayingEnd": true
  }
];

const profileFor=(meta:HfrPageMeta)=>SOURCE_COMPLETION_PROFILES.find(p=>p.animationId===meta.key);
/** Preserve generated wrappers. Only the exact P036 source/domain differs. */
export function withSourcePageProgress(meta:HfrPageMeta):HfrPageMeta {
  const p=profileFor(meta);if(!p)return meta;
  if(meta.sourceSha256!==p.sourceSha256||meta.compiler!==p.compiler||meta.progressTimeline!==p.mainCharacterId||
    ![p.metadataFrames,p.frames].includes(meta.progressFrameCount)||meta.sourceRootFrameCount!==10||
    meta.stage.width!==800||meta.stage.height!==600||meta.stage.fps!==12||meta.completionMode!=='timeline')
    throw Error('HFR_SOURCE_COMPLETION_METADATA_MISMATCH');
  return meta.progressFrameCount===p.frames?meta:{...meta,progressFrameCount:p.frames};
}
const sameMatrix=(clip:MovieClip,matrix:readonly number[])=>[clip.m.a,clip.m.b,clip.m.c,clip.m.d,clip.m.tx,clip.m.ty].every((n,i)=>n===matrix[i]);
function sourceObject(runtime:Runtime,parent:MovieClip,end:SourceObjectEnd):MovieClip|null {
  const object=parent.children.get(end.depth);
  return object instanceof MovieClip&&object.rt===runtime&&object.parentClip===parent&&!object.removed&&
    object.charId===end.characterId&&object.def===runtime.page.dictionary[end.characterId]&&
    object.frame===end.frame&&!object.playing&&(!end.matrix||sameMatrix(object,end.matrix))?object:null;
}
/** Undefined preserves other pages' existing behavior. A selected profile is
 * always false until exact live source state establishes its own exit. */
export function sourcePageComplete(meta:HfrPageMeta,runtime:Runtime,validatedDataSha256:string|null):boolean|undefined {
  const p=profileFor(meta);if(!p)return undefined;
  if(p.kind==='blocked-source-threshold'||meta.sourceSha256!==p.sourceSha256||meta.progressTimeline!==p.mainCharacterId||
    validatedDataSha256!==p.dataSha256||runtime.page.placement.animationId!==p.animationId||runtime.page.source.sha256!==p.sourceSha256||
    runtime.page.compiler!==p.compiler||runtime.errors.length||runtime.queue.length||runtime.page_.removed||runtime.page_.def!==runtime.page.root||
    runtime.page.root.frameCount!==10||runtime.page.root.labels.begin!==6||runtime.page_.frame!==6||runtime.page_.playing)return false;
  const main=runtime.page_.children.get(p.mainDepth);
  if(!(main instanceof MovieClip)||main.rt!==runtime||main.parentClip!==runtime.page_||main.removed||!main.visible||main.scriptMoved||
    main.charId!==p.mainCharacterId||main.def!==runtime.page.dictionary[p.mainCharacterId]||main.totalFrames!==p.frames||
    main.name!=='animation'||!sameMatrix(main,p.mainMatrix))return false;
  const section=runtime.Global.get('quizSection'),count=runtime.Global.get('quizDragCount');
  const mainEnd=main.frame===p.frames&&(p.allowPlayingEnd||!main.playing)&&section===false;
  if(p.kind==='main-end')return mainEnd&&(p.solvedCount===undefined||count===p.solvedCount);
  if(p.kind==='rectangle-or-main-end'&&mainEnd)return true; // Authored second-wrong played-through path, not mastery.
  if(main.frame!==p.questionFrame||main.playing||runtime.drag!==null||runtime.pressed!==null)return false;
  const actors=p.actors?.map(end=>sourceObject(runtime,main,end));
  if(!actors?.length||actors.some(o=>!o||o.get('enabled')!==false))return false;
  if(p.kind==='rectangle-or-main-end')return section===false&&count===p.solvedCount&&!!p.rectangle&&!!sourceObject(runtime,main,p.rectangle);
  const tries=runtime.Global.get('quizTryCount');
  return p.kind==='resolved-last-frame'&&section===true&&count===0&&Number.isSafeInteger(tries)&&tries>=0&&tries<=3&&
    !!p.coaches?.length&&p.coaches.every(end=>sourceObject(runtime,main,end)!==null);
}

// Final quiz score. The original quiz program keeps its answers in _global
// arrays. This only reads them, to keep the finished score on this device.
// It stays in this file: adding a file to the shared renderer renumbers it in
// over 2,000 lesson scripts, and production builds refuse that many changes.

/** True for the lesson's question page (source file LxFQ02), not its introduction. */
export const isFinalQuizPage = (meta: Pick<HfrPageMeta, "key" | "lessonPagesByFile">): boolean =>
  Object.entries(meta.lessonPagesByFile).some(([file, key]) => key === meta.key && /^L\d+FQ02$/.test(file));

/** The score once every question has an answer; null before that. */
export function finishedFinalQuizScore(globals: {get(name: string): unknown}): QuizScore | null {
  const correct = globals.get("arrayCorrectAnswer"), wrong = globals.get("arrayWrongAnswer");
  const total = Number(globals.get("totalQuestionsCount"));
  if (!(correct instanceof ASArray) || !(wrong instanceof ASArray) || !Number.isSafeInteger(total) || total < 1) return null;
  return correct.a.length + wrong.a.length === total ? {correct: correct.a.length, total} : null;
}
