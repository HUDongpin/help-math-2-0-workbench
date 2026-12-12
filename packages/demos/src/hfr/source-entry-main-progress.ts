import type {HfrPageMeta, PageData} from './types';
interface SourceEntryMainProfile {
 readonly animationId:string;readonly sourceSha256:string;readonly sourceBytes:number;readonly dataSha256:string;
 readonly compiler:string;readonly rootFrames:number;readonly entryFrame:number;readonly name:string;
 readonly characterId:number;readonly depth:number;readonly matrix:readonly number[];readonly frames:number;
 readonly previousTimeline:number;readonly previousFrames:number;
}
/** Two source-program-proved entry-main roles. The old longest-stream child
 * metadata remains preserved evidence; no playback/frame/tick is changed. */
export const SOURCE_ENTRY_MAIN_PROFILES: readonly SourceEntryMainProfile[] = [
  {
    "animationId": "shared-geo001-l03-p024",
    "sourceSha256": "77863566137f7d04735abbe2722f1c4e1377d33b7c279d27fb3ed03443a49eed",
    "sourceBytes": 646205,
    "dataSha256": "2873ffb5fc17b48c50e25830138a03683a14c87d73986c3eaae0e2b3c0e6ba70",
    "compiler": "hfr-compile 0.1.3-candidate",
    "rootFrames": 10,
    "entryFrame": 6,
    "name": "animation",
    "characterId": 195,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frames": 285,
    "previousTimeline": 127,
    "previousFrames": 304
  },
  {
    "animationId": "shared-geo001-l03-p025",
    "sourceSha256": "adc1442e07603161a61a3bffb45bec5d8aa6f556ee5a8cc336746bc061b97d2c",
    "sourceBytes": 498801,
    "dataSha256": "ec868c319462dfe5a9e3398edf34092b4faa2d57478b5e0779203cd8b23abfcb",
    "compiler": "hfr-compile 0.1.3-candidate",
    "rootFrames": 10,
    "entryFrame": 6,
    "name": "animation",
    "characterId": 193,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frames": 145,
    "previousTimeline": 169,
    "previousFrames": 205
  }
];
const profileFor=(key:string)=>SOURCE_ENTRY_MAIN_PROFILES.find(p=>p.animationId===key);
/** Select the exact source role during metadata creation, never whichever clip
 * happens to be playing. Other pages preserve their existing metadata object. */
export function withSourceEntryMainProgress<T extends Readonly<Partial<HfrPageMeta>>>(meta:T):T {
 const p=profileFor(meta.key??'');if(!p)return meta;
 // Packet readers accept partial metadata. Missing source identity cannot
 // authorize a role conversion; preserve that exact caller object instead.
 // Complete conflicting identities still fail closed below.
 const stage=meta.stage;
 if(meta.lessonKey===undefined||meta.dataUrl===undefined||meta.hasSpanishNarration===undefined||
   meta.sourceSha256===undefined||meta.compiler===undefined||meta.sourceRootFrameCount===undefined||
   meta.progressTimeline===undefined||meta.progressFrameCount===undefined||meta.completionMode===undefined||!stage||
   stage.width===undefined||stage.height===undefined||stage.fps===undefined)return meta;
 const previous=meta.progressTimeline===p.previousTimeline&&meta.progressFrameCount===p.previousFrames;
 const current=meta.progressTimeline===p.characterId&&meta.progressFrameCount===p.frames;
 if(meta.lessonKey!=='shared-geo001-l03'||meta.dataUrl!==`/flash-assets/g678-local/${p.animationId}/hfr/${p.animationId}.data.json`||meta.hasSpanishNarration!==true||
   meta.sourceSha256!==p.sourceSha256||meta.compiler!==p.compiler||meta.sourceRootFrameCount!==p.rootFrames||
   meta.stage?.width!==800||meta.stage?.height!==600||meta.stage?.fps!==12||meta.completionMode!=='timeline'||!previous&&!current)
   throw Error('HFR_SOURCE_ENTRY_MAIN_METADATA_MISMATCH');
 return current?meta:{...meta,progressTimeline:p.characterId,progressFrameCount:p.frames};
}
/** The renderer already computed this SHA before resolving the page session.
 * It binds the explicit role to the exact data and actual begin placement. */
export function assertSourceEntryMainData(meta:HfrPageMeta,data:PageData,validatedDataSha256?:string):void {
 const p=profileFor(meta.key);if(!p)return;
 const placements=data.root.frames[p.entryFrame-1]?.filter(t=>t.op==='place'&&t.name===p.name)??[];
 const main=placements.length===1?placements[0]:null,definition=data.dictionary[p.characterId];
 if(validatedDataSha256!==p.dataSha256||data.placement.animationId!==p.animationId||data.source.sha256!==p.sourceSha256||
   data.source.bytes!==p.sourceBytes||data.compiler!==p.compiler||data.root.frameCount!==p.rootFrames||data.root.labels.begin!==p.entryFrame||
   meta.progressTimeline!==p.characterId||meta.progressFrameCount!==p.frames||!main||main.charId!==p.characterId||main.depth!==p.depth||
   JSON.stringify(main.m)!==JSON.stringify(p.matrix)||definition?.kind!=='sprite'||definition.frameCount!==p.frames)
   throw Error('HFR_SOURCE_ENTRY_MAIN_DATA_MISMATCH');
}
