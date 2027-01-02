import {needsConstruction, validConstruction} from './texas-pilot-constructions';
import {validQuadrilateral} from './texas-pilot-quadrilateral';

export type Localized = readonly [string, string];
export type PilotClip = {
  name: string;
  sha256: string;
  starts: number[];
  duration: number;
  bytes: number;
  voice: string;
};
type Origin = {id: string; sourceHash: string; fit: 'target' | 'support'};
export type PilotQuestion = {
  id: string;
  prompt: Localized;
  choices: Localized[];
  answer: number;
  hint: Localized;
  why: Localized;
  clip: Localized;
} & ({kind: 'check'} | {kind: 'warmup'} | ({kind: 'practice'; source: string} & Origin));
export type Investigation = {
  rows: (Localized|null)[][];
  fields: {label: Localized; answer: number}[];
  reason: Pick<PilotQuestion,'prompt'|'choices'|'answer'|'why'|'hint'>;
};
export type InvestigationWork = {
  first: number[];
  values: number[];
  firstReason: number;
  reason: number;
};
export type Retest = {
  id: string;
  prompt: Localized;
  fields: {label: Localized; answer: number}[];
  alternatives?: number[][];
  why: Localized;
  rubric: Localized;
  clip: Localized;
};
// New questions after a review. One try each, with no hints, in sets of three.
// Without choices, the student types a whole number.
export const FRESH_SET = 3;
export type FreshQuestion = {
  id: string;
  prompt: Localized;
  choices?: Localized[];
  answer: number;
  why: Localized;
  clip: Localized;
};
export type FreshBank = {
  revision: string;
  questions: Record<string, FreshQuestion[]>;
  tracks: Record<string, PilotClip>;
};
export type Judgment = 'advance' | 'explain' | 'reteach';
export type PilotStep = {
  revision: string;
  // Exact prior digest for a step that originally ended after guided work.
  guidedRevision?: string;
  // Added by localPilot after verifying the versioned learning content.
  lessonTitle: Localized;
  short?: Localized;
  retest?: Retest;
  // Added by attachFresh. Kept out of the step's revision.
  fresh?: FreshQuestion[];
  board?: Investigation;
  references?: (Origin & {label:string})[];
  id: string;
  unit: string;
  grade: number;
  codes: string[];
  title: Localized;
  unitTitle: Localized;
  concept: string;
  prerequisites: string[];
  reviewLinks?: string[];
  process: string[];
  pages: (Origin & {label: string; role: string; guide: Localized})[];
  model: Localized | null;
  terms: [Localized,Localized][];
  cues: Localized[];
  clip: Localized;
  prompt: Localized;
  questions: PilotQuestion[];
};
export type PilotTopic = {
  lab: 'geometry-data' | 'finance' | 'place-value' | 'addition' | 'multiplication' | 'division' | 'measurement' | 'products' | 'angles' | 'fractions' | 'time-measures' | 'category-graphs' | 'decimals' | 'patterns' | 'investigation';
  short: Localized;
  id: string;
  title: Localized;
  steps: PilotStep[];
};
export type PilotData = {
  legacyRevision?: string;
  revision: string;
  version: string;
  topics: PilotTopic[];
  tracks: Record<string, PilotClip>;
};

// Page 0 is the model. The independent task follows the guided questions.
// Its single submission is separate from scores for guided retry practice.
export type StepWork = {
  revision: string;
  // A previously earned star with the newly added check still outstanding.
  guidedRevision?: string;
  explored: boolean;
  answers: number[][];
  hints: number[];
  hintAt?: Record<number, number>;
  dots?: string[];
  pegs?: string[];
  drawing?: number[];
  investigation?: InvestigationWork;
  firstReason?: number;
  garden?: [number,number];
  support?: string[];
  draft?: (number|null)[];
  retest?: number[];
  judgment?: Judgment;
  // How many new questions had been answered when the example was last
  // worked through again. Absent until the first review.
  reviewedAt?: number;
  // One answer for each new question, in order.
  fresh?: number[];
};
export type PilotProgress = {assigned: string | null; work: Record<string, StepWork>};
// Keep the new questions apart from the signed lesson file, so adding them
// never changes a revision or an answer sheet.
export function attachFresh(pilot: PilotData, bank: FreshBank): PilotData {
  return {...pilot, tracks: {...pilot.tracks, ...bank.tracks}, topics: pilot.topics.map(topic => ({...topic,
    steps: topic.steps.map(step => bank.questions[step.id] ? {...step, fresh: bank.questions[step.id]} : step)}))};
}
export const validFresh = (question: FreshQuestion, value: unknown): value is number =>
  Number.isSafeInteger(value) && Number(value) >= 0 && Number(value) < (question.choices?.length ?? 1_000_000);
export const emptyPilot = (): PilotProgress => ({assigned: null, work: {}});
export const lessonHref = (id: string, code?: string, page?: number) =>
  '/?screen=texas-lesson&pilot=' + encodeURIComponent(id) + (code ? '&step=' + encodeURIComponent(code) : '')
    + (page === undefined ? '' : '&part=' + (page+1));
export const galaxyHref = (id: string) => '/?screen=galaxy&pilot=' + encodeURIComponent(id);
export const teacherHref = (id: string) => '/?role=teacher&screen=texas&pilot=' + encodeURIComponent(id);
export const supportHref = (id:string, from:string, review:string, page?:number) =>
  lessonHref(id,from,page)+'&review='+encodeURIComponent(review);
// Work saved without a sign-in keeps the first key, which has no learner.
export const pilotStoragePrefix = (learner = '') => 'helpmath:texas-pilot:v2:' + (learner && 'learner:' + learner + ':');
export const pilotStorageKey = (pilot: PilotData, learner = '') => pilotStoragePrefix(learner) + pilot.revision;
export const lastPage = (step: PilotStep) => step.questions.length + (step.retest ? 1 : 0);
// Offer a geometry refresher without changing the original 4-07 graded
// questions, their stored revision, or the TEKS prerequisite sequence.
export const optionalReviews = (step:PilotStep) =>
  step.codes[0]==='4.5C'?['4.6D']:step.reviewLinks;
export const reviewCodes = (step:PilotStep) => [...step.prerequisites,...(optionalReviews(step)??[])];
export const reviewStep = (pilot:PilotData,step:PilotStep,code:string) => {
  if (!reviewCodes(step).includes(code)) return;
  return pilot.topics.flatMap(t=>t.steps).find(s=>s.codes.includes(code));
};

// Offer the adjacent unit in the same grade when one side is newly connected.
// The original joint finance path remains a single assignment.
export function adjacentTopic(pilot:PilotData,topic:PilotTopic,offset:1|-1=1) {
  const edge=offset>0?topic.steps.at(-1)!:topic.steps[0];
  const id=edge.grade+'-'+String(Number(edge.unit.slice(2))+offset).padStart(2,'0');
  return pilot.topics.find(other=>other!==topic && (topic.lab==='investigation'||other.lab==='investigation')
    && other.steps.some(step=>step.unit===id));
}

function validReason(value:unknown):value is number{
  return value===0 || value===1 || value===2;
}
// The new tables use unsigned or signed amounts, plain decimals and fractions.
// A decimal comma is allowed. Learners enter no thousands separators.
function validAmount(n:unknown):n is number {
  return typeof n==='number' && Number.isFinite(n) && Math.abs(n)<=9_999_999_999;
}
export function investigationNumber(input:string):number|undefined {
  const s=input.trim().replace(/^−/,'-');
  if(!s || s.length>24)return;
  const fraction=/^([+-]?\d{1,10})\s*\/\s*(\d{1,10})$/.exec(s);
  const value=fraction ? Number(fraction[1])/Number(fraction[2]) :
    /^[+-]?(?:\d+|\d*[.,]\d{1,6})$/.test(s)?Number(s.replace(',','.')):NaN;
  return validAmount(value)?value:undefined;
}
export function validInvestigation(board:Investigation,work:InvestigationWork|undefined):work is InvestigationWork {
  return Boolean(work && Array.isArray(work.values) && Array.isArray(work.first) &&
    work.values.length===board.fields.length && work.first.length===board.fields.length &&
    board.fields.every((f,i)=>work.values[i]===f.answer && validAmount(work.first[i])) &&
    validReason(work.firstReason) && work.reason===board.reason.answer);
}

function validGarden(value:unknown):value is [number,number]{
  return Array.isArray(value)&&value.length===2&&value.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=9999);
}

export function parseResponse(input:string):number | undefined {
  const value=input.trim();
  if (!value || value.length>24) return;
  // Use the grouping convention displayed in both Texas locales. Also
  // accept decimal commas in values below 1 and a simple fraction.
  const fraction=/^(\d{1,9})\s*\/\s*(\d{1,9})$/.exec(value);
  if (fraction && Number(fraction[2])>0) return Number(fraction[1])/Number(fraction[2]);
  const normalized=/^0?,\d{1,6}$/.test(value) ? value.replace(',','.') : value;
  if (!/^(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,6})?|\.\d{1,6})$/.test(normalized))return;
  const n=Number(normalized.replaceAll(',',''));
  return n<=9_999_999_999 ? n : undefined;
}
export function denominatorField(step:PilotStep,index:number){
  const code=step.codes[0];
  return (index===1 && ['3.3C','3.3E','3.3B'].includes(code)) || (index===0 && code==='3.3H');
}
// A grid count and a decimal can both express the same amount. Keep the
// student's two responses independent and never infer one from the other.
const decimalColumns:Record<string,number[]>={
  '4.2E':[1], '4.2G':[1], '4.3G':[0,1], '4.2H':[0,1,2], '4.2F':[3,4,5], '4.4A':[0,1],
};
export function isDecimalField(step:PilotStep,index:number){
  return step.unit==='4-02' && Boolean(decimalColumns[step.codes[0]]?.includes(index));
}
export function validField(step:PilotStep,index:number,value:unknown):value is number {
  if(step.board) return Number.isInteger(index)&&index>=0&&index<(step.retest?.fields.length??0)&&validAmount(value);
  if (typeof value!=='number'||!Number.isFinite(value)||value<0||value>9_999_999_999) return false;
  const code=step.codes[0];
  if (step.unit==='4-04')return Number.isInteger(index)&&index>=0&&index<(step.retest?.fields.length??0)&&Number.isInteger(value);
  if (step.unit==='4-02'){
    if(index<0||index>=(step.retest?.fields.length??0)||!Number.isInteger(index))return false;
    return isDecimalField(step,index) ? Math.round(value*100)/100===value : Number.isInteger(value)&&value<=100;
  }
  if (code==='3.7C' && index<4) return Number.isInteger(value) &&
    (index%2===0 ? value>=1 && value<=12 : value<60);
  if (denominatorField(step,index)) return Number.isInteger(value) && value>0;
  if (code==='3.4C' && index===1) return Number.isInteger(value) && value<100;
  if (code==='3.2C' && index===2) return value>=5000 && value<=8000 && value%50===0;
  if (code==='3.2A' && index<5) return Number.isInteger(value) && value<=9;
  return (code==='4.2A' && index===2) || (code==='4.2B' && index===3) || Number.isInteger(value);
}
export function responseField(step:PilotStep,index:number,text:string) {
  if(step.board) {
    const value=investigationNumber(text);
    return validField(step,index,value)?value:undefined;
  }
  const raw=text.trim(),code=step.codes[0];
  if(step.unit==='4-02'){
    // No thousands separators in this unit. Both 1.25 and 1,25 mean 125 hundredths.
    const notation=isDecimalField(step,index)?/^(?:\d+|\d*[.,]\d{1,2})$/:/^\d+$/;
    if(raw.length>24||!notation.test(raw))return;
    const value=Number(raw.replace(',','.'));
    return validField(step,index,value)?value:undefined;
  }
  if (code==='3.2A' && index<5 && !/^\d$/.test(raw))return;
  const decimal=(code==='4.2A' && index===2) || (code==='4.2B' && index===3);
  if (!decimal && !/^(?:\d+|[1-9]\d{0,2}(?:,\d{3})+)$/.test(raw))return;
  const value=parseResponse(raw);
  return validField(step,index,value)?value:undefined;
}
function validDraft(step:PilotStep,values:unknown):values is (number|null)[] {
  return Boolean(step.retest && Array.isArray(values) && values.length===step.retest.fields.length &&
    step.retest.fields.every((_,i)=>values[i]===null || validField(step,i,values[i])));
}
function validSubmission(step:PilotStep,values:unknown):values is number[] {
  return validDraft(step,values) && values.every(n=>n!==null);
}
export function retestMatches(step:PilotStep,values:number[]) {
  // This compares with the sample response. A teacher judges alternative
  // estimates for 4.4G as well as all explanations, drawings and reasoning.
  if (!step.retest || !validSubmission(step,values)) return false;
  return step.retest.fields.every((field,i)=>field.answer===values[i]) ||
    Boolean(step.retest.alternatives?.some(row=>row.length===values.length && row.every((n,i)=>n===values[i])));
}
const validJudgment=(decision:unknown):decision is Judgment =>
  decision==='advance'||decision==='explain'||decision==='reteach';

export function stepDone(step: PilotStep, progress: PilotProgress) {
  const work = progress.work[step.id];
  const earnedBeforeCheck = step.guidedRevision && work?.guidedRevision === step.guidedRevision;
  return Boolean(work?.explored && (!step.retest || work.retest || earnedBeforeCheck) && step.questions.every(
    (q, i) => work.answers[i]?.at(-1) === q.answer,
  ));
}
export function nextStepIndex(topic: PilotTopic, progress: PilotProgress) {
  const index = topic.steps.findIndex(s => !stepDone(s, progress));
  return index < 0 ? topic.steps.length : index;
}
export function nextPageIndex(step: PilotStep, progress: PilotProgress) {
  const work = progress.work[step.id];
  if (!work?.explored) return 0;
  const i = step.questions.findIndex((q, j) => work.answers[j]?.at(-1) !== q.answer);
  return i < 0 ? lastPage(step) : i + 1;
}
export function pilotStats(steps: PilotStep[], progress: PilotProgress) {
  const result = {total: 0, solved: 0, firstTry: 0, retried: 0, hinted: 0, steps: 0};
  for (const step of steps) {
    if (stepDone(step, progress)) result.steps++;
    const work = progress.work[step.id];
    for (const [i,q] of step.questions.entries()) {
      result.total++;
      const attempts = work?.answers[i];
      if (work?.hints.includes(i)) result.hinted++;
      if (attempts?.at(-1) !== q.answer) continue;
      result.solved++;
      if (attempts.length === 1) result.firstTry++;
      else result.retried++;
    }
  }
  return result;
}

// The two dot-plot tasks store only marks on the supplied axes, never text.
function validDots(step: PilotStep, dots: unknown): dots is string[] {
  if (!Array.isArray(dots) || dots.length > 16 || dots.some(n=>typeof n!=='string')) return false;
  if (step.codes[0]==='7.6G') return dots.length<=12 && dots.every(n=>/^books-[1-3]$/.test(n));
  return step.codes[0]==='7.12A' && dots.every(n=>/^[AB]-[1-8]$/.test(n)) &&
    ['A','B'].every(group=>dots.filter(n=>n.startsWith(group)).length<=8);
}

// Only these reviewed teacher notes, cues, definitions and feedback changed.
// Each exception is one-way and tied to the full step digests. All stored work
// still passes through the normal answer and sequence checks in restorePilot.
const compatibleVersions=new Map<string,readonly [prior:string,current:string]>([
  ['tx-6-integer-models',[ // 6.3C
    '09e7214818bbe54a047cf28128eaaddb5b4a489eda0a96baae4fcffc8c670663',
    'a4de8c50c8b36b22e9ff5ba212b89fc1ed61d5e4a587f58e972f635add88600c',
  ]],
  ['tx-4-expanded-form',[ // 4.2B
    '50e78ae7e5084ad37cca3d6d4e6e67325223c2026aa153a5d03afb5a34f4026c',
    '8d8892c510387287013ddbf06b987802f00b26e058d5eee1c3ad18b0faaa13bf',
  ]],
  ['tx-4-compare-units',[ // 4.8A
    'b4d4dddac90e2f0111fea218791da8fc996801919bf49fb806d6387d4b378963',
    '9640b5ac565878ff24422fcc0421a6965aa0cb189cfa1a5d50f4b8ab30d7357e',
  ]],
  ['tx-4-profit',[ // 4.10B
    '9ccd1eb4dec51822f4c04bbce9eadb1a59ab38d96514386441e1b11240546b88',
    '09b1e1f78cf76a07474f280d68f55d11d0fbebd5c5b91dcd7103638f49e810a5',
  ]],
  ['tx-6-opposites-absolute-value',[ // 6.2B
    '74e592597d0e083add4a45b0e076b8870e4b751a9eae16cf385b64e81d4f7e92',
    '22cd10d0c647f6107b4a23bef590d15d609d66dab1109fd68ac34b104106c581',
  ]],
  ['tx-6-rates',[ // 6.4D
    '34b3f8f4d625c38bfb44258c8df48adc85793ea2315fb3ee3c20e99cb8b49eb8',
    'd1b6d5966f784db090b5caee68408c166d34b36abe915b554eb1833fa741fc0c',
  ]],
  ['tx-6-evaluate-expressions',[ // 6.7A
    '844316d946fe520313adbd97cabc3063613e392fdab233d918d902e8b2200698',
    '6f598aff6cce164ba35abe087bd72aaf787257cd655832ac9fe0350ff8ed93ba',
  ]],
  ['tx-6-compare-rules',[ // 6.4A
    'b269b97d42295b6519c1ce87180e07869e7b5445622324e74afb56f20bc1ac39',
    'b8d277c8d913d73c3a9f8d034975f4a32a599f06e316fedbe4ac2cdedb31b293',
  ]],
  ['tx-6-represent-relations',[ // 6.6C
    '92d2f7920c704cf64bbe1569a24c7acae737a72b01e99bf72f957b481842116f',
    '439039253a579ce8edb9633702fa8fa270c8c6d0095a9beb5cde7cc427c7120f',
  ]],
  ['tx-6-distribution-shape',[ // 6.12B
    '8ca90a0d1e0d69312b4f8ef1ca886f23872821adb60dba52c30493facb10bb31',
    'f7ce3e0c31c952383ee3ac211aa04f02af309adcbc6b3d7ac7d1512588475e34',
  ]],
  ['tx-8-scientific-notation',[ // 8.2C
    'f790d43313c67ccbc577b51915372685dd490c4468d3866c2325ea1bbaabaaf7',
    '299938df2bd63755caf4684e9cf628084b6d0b06874c3203febeeb9a614f7722',
  ]],
  ['tx-8-proportional-slope',[ // 8.4B
    '572d8879a3351aa6de96b29d597ad60dd829a88e2932215ae389234135a21363',
    '6aa1d50094ec3ef0ddce35d52b69717c1014ac8da9e4941b79649da22bc320f9',
  ]],
  ['tx-8-distinguish-proportion',[ // 8.5F
    '48bede54b06765923627204fea5d4e5467fb957a152b1858e8ea74d53c55ef82',
    '23dd03ed8de0d4f4105ddea09211e90bf38ff30707c09bddb362ce0434b268db',
  ]],
  ['tx-8-identify-functions',[ // 8.5G
    '6fae9013e338b379d5e5370f45e811f7b838f8b8005552de22cfb706c5fd0042',
    'c60783cb223522144e60dd5e945b41b8631d642bac7716cd7b26d0c7b7d4cc43',
  ]],
  ['tx-8-scatter-patterns',[ // 8.5C
    '9e1a8c94f9899b2acc237604d5fd6ec9c17a09713fa4c771803a1197b3cdf97a',
    '906afcde31468d9340810aec3093671ba738348ce3a10338ce4fa0dd215c50b3',
  ]],
]);

function compatibleStep(step:PilotStep,revision:unknown) {
  if (revision===step.revision) return true;
  const pair=compatibleVersions.get(step.id);
  return pair!==undefined && revision===pair[0] && step.revision===pair[1];
}

// Treat stored data as untrusted. Keep the valid prefix for each path. A
// forged finish flag, stale question ID, or skipped page never unlocks a node.
export function restorePilot(pilot: PilotData, raw: string | null, legacy=false): PilotProgress {
  const state = emptyPilot();
  if (!raw) return state;
  try {
    const prior = JSON.parse(raw);
    if (pilot.topics.some(t => t.id === prior?.assigned)) state.assigned = prior.assigned;
    for (const topic of pilot.topics) {
      for (const step of topic.steps) {
        const old = prior?.work?.[step.id];
        if (typeof old?.explored!=='boolean' || !Array.isArray(old.answers)) break;
        // Only an exact reconstruction of the previous three paths may
        // supply unversioned work. Changing a scored step stops its prefix.
        const guidedOnly = Boolean(step.guidedRevision && (legacy
          ? pilot.legacyRevision && old.revision === undefined
          : old.revision === step.guidedRevision));
        if (!guidedOnly && (legacy || !compatibleStep(step,old.revision))) break;
        const work: StepWork = {revision:step.revision, explored: true, answers: [], hints: []};
        if (Array.isArray(old.support)) {
          const codes=reviewCodes(step).filter(c=>old.support.includes(c) && reviewStep(pilot,step,c));
          if (codes.length) work.support=codes;
        }
        if (!old.explored) {
          if (work.support) state.work[step.id]={...work,explored:false};
          break;
        }
        if (step.board) {
          if(!validInvestigation(step.board,old.investigation)) break;
          const {first,values,firstReason,reason}=old.investigation;
          work.investigation={first,values,firstReason,reason};
        }
        if (step.codes[0]==='3.6B') {
          if (!validQuadrilateral(old.pegs)) break;
          work.pegs=old.pegs;
        }
        if (needsConstruction(step.codes[0])){
          if (!validConstruction(step.codes[0],old.drawing)) break;
          work.drawing=old.drawing;
        }
        if (step.codes[0]==='4.4H'){
          if (!validReason(old.firstReason)) break;
          work.firstReason=old.firstReason;
        }
        if (validDots(step, old.dots)) work.dots = old.dots;
        state.work[step.id] = work;
        for (const [i, question] of step.questions.entries()) {
          if (Array.isArray(old.hints) && old.hints.includes(i)) {
            work.hints.push(i);
            const timing=old.hintAt?.[i];
            const attempts=Array.isArray(old.answers[i])?old.answers[i]:[];
            if (Number.isInteger(timing) && timing>=0 && timing<=question.choices.length-1 &&
              timing<=attempts.length && !attempts.slice(0,timing).includes(question.answer)) {
              (work.hintAt??={})[i]=timing;
            }
          }
          const a: unknown = old.answers[i];
          if (!Array.isArray(a) || a.length < 1 || a.length > question.choices.length ||
              a.some(n => !Number.isInteger(n) || n < 0 || n >= question.choices.length) ||
              new Set(a).size !== a.length || a.slice(0,-1).includes(question.answer)) break;
          work.answers.push(a);
          if (a.at(-1) !== question.answer) break;
        }
        if (step.retest && nextPageIndex(step,state)===lastPage(step)) {
          // Prior sheets had no independent check. Never import a submission,
          // draft or teacher decision from them. Restore the star only after
          // rechecking every guided answer, even on subsequent saves.
          if (!guidedOnly && validSubmission(step,old.retest)) {
            work.retest=old.retest;
            if (validJudgment(old.judgment)) work.judgment=old.judgment;
          } else {
            if (!guidedOnly && validDraft(step,old.draft)) work.draft=old.draft;
            if (step.guidedRevision && (guidedOnly || old.guidedRevision===step.guidedRevision)) {
              work.guidedRevision=step.guidedRevision;
            }
          }
        }
        if (!stepDone(step, state)) break;
        if (!legacy && step.fresh) {
          const fresh:number[]=[];
          if (Array.isArray(old.fresh)) for (const [i,value] of old.fresh.entries()) {
            if (!step.fresh[i] || !validFresh(step.fresh[i],value)) break;
            fresh.push(value);
          }
          if (fresh.length) work.fresh=fresh;
          if (Number.isInteger(old.reviewedAt) && old.reviewedAt>=0 && old.reviewedAt<=fresh.length) work.reviewedAt=old.reviewedAt;
        }
        if (!legacy && step.codes[0]==='4.5D' && validGarden(old.garden)) work.garden=old.garden;
      }
    }
  } catch {
    return emptyPilot();
  }
  return state;
}

export type PilotAction =
  | {type: 'assign'; topic: string | null}
  | {type: 'explore'; topic: string; step: string; pegs?:string[]; drawing?:number[]; firstReason?:number; investigation?:InvestigationWork}
  | {type: 'garden'; topic:string; step:string; values:number[]}
  | {type: 'support'; topic:string; step:string; code:string}
  | {type: 'draft'; topic:string; step:string; question:string; values:(number|null)[]}
  | {type: 'submit'; topic:string; step:string; question:string; values:number[]}
  | {type: 'judge'; topic:string; step:string; decision:Judgment}
  | {type: 'review'; topic:string; step:string}
  | {type: 'fresh'; topic:string; step:string; question:string; value:number}
  | {type: 'plot'; topic: string; step: string; dots: string[]}
  | {type: 'hint' | 'answer'; topic: string; step: string; question: string; choice?: number};

export function recordPilot(pilot: PilotData, progress: PilotProgress, action: PilotAction): PilotProgress {
  const topic = pilot.topics.find(p => p.id === action.topic);
  if (action.type === 'assign') {
    return topic || action.topic === null ? {...progress, assigned: action.topic} : progress;
  }
  if (!topic) return progress;
  const index = topic.steps.findIndex(s => s.id === action.step);
  const step = topic.steps[index];
  if (!step) return progress;
  const previous = progress.work[step.id];
  if (action.type==='garden') {
    if (step.codes[0]!=='4.5D' || !previous || previous.garden || !validGarden(action.values)
      || nextStepIndex(topic,progress)!==topic.steps.length) return progress;
    return {...progress,work:{...progress.work,[step.id]:{...previous,garden:[...action.values]}}};
  }
  if (action.type==='judge') {
    if (!previous?.retest || !stepDone(step,progress) || !validJudgment(action.decision)) return progress;
    const judged:StepWork={...previous,judgment:action.decision};
    // A new request to reteach asks for a new review.
    if (action.decision==='reteach' && previous.judgment!=='reteach') delete judged.reviewedAt;
    return {...progress,work:{...progress.work,[step.id]:judged}};
  }
  if (action.type==='review') {
    const at=previous?.fresh?.length??0;
    if (!previous || previous.reviewedAt===at || !stepDone(step,progress)) return progress;
    return {...progress,work:{...progress.work,[step.id]:{...previous,reviewedAt:at}}};
  }
  if (action.type==='fresh') {
    const answers=previous?.fresh??[], question=step.fresh?.[answers.length];
    if (!previous || !question || question.id!==action.question || !validFresh(question,action.value) ||
      !stepDone(step,progress)) return progress;
    return {...progress,work:{...progress.work,[step.id]:{...previous,fresh:[...answers,action.value]}}};
  }
  const current=nextStepIndex(topic,progress);
  const makeUp = previous?.guidedRevision && previous.guidedRevision===step.guidedRevision &&
    (action.type==='draft'||action.type==='submit');
  if (index>current || (index<current && action.type!=='support' && !makeUp)) return progress;
  const work: StepWork = {...previous, revision:step.revision, explored: true, answers: [...(previous?.answers ?? [])], hints: [...(previous?.hints ?? [])]};
  if (action.type === 'explore') {
    if (previous?.explored) return progress;
    if(step.board) {
      if(!validInvestigation(step.board,action.investigation))return progress;
      const {first,values,firstReason,reason}=action.investigation;
      work.investigation={first:[...first],values:[...values],firstReason,reason};
    }
    if (step.codes[0]==='3.6B') {
      if (!validQuadrilateral(action.pegs)) return progress;
      work.pegs=[...action.pegs];
    }
    if (needsConstruction(step.codes[0])){
      if (!validConstruction(step.codes[0],action.drawing)) return progress;
      work.drawing=[...action.drawing];
    }
    if (step.codes[0]==='4.4H'){
      if (!validReason(action.firstReason))return progress;
      work.firstReason=action.firstReason;
    }
  } else if (action.type==='support') {
    if (!reviewStep(pilot,step,action.code) || previous?.support?.includes(action.code)) return progress;
    work.explored=previous?.explored??false;
    work.support=reviewCodes(step).filter(c=>c===action.code || previous?.support?.includes(c));
  } else if (action.type==='submit'||action.type==='draft') {
    if (!previous?.explored || previous.retest || !step.retest || action.question!==step.retest.id ||
      nextPageIndex(step,progress)!==lastPage(step))return progress;
    if (action.type==='draft'){
      if (!validDraft(step,action.values))return progress;
      work.draft=[...action.values];
    } else {
      if (!validSubmission(step,action.values)) return progress;
      work.retest=[...action.values];
      delete work.draft;
      delete work.guidedRevision;
    }
  } else if (action.type === 'plot') {
    if (!previous?.explored || !validDots(step,action.dots) ||
        step.questions[nextPageIndex(step,progress)-1]?.kind !== 'check') return progress;
    work.dots = [...action.dots];
  } else {
    const i = nextPageIndex(step, progress) - 1;
    const q = step.questions[i];
    if (!previous?.explored || !q || q.id !== action.question) return progress;
    if (action.type === 'hint') {
      if (work.hints.includes(i)) return progress;
      work.hints.push(i);
      work.hintAt={...work.hintAt,[i]:work.answers[i]?.length??0};
    } else {
      const attempts = work.answers[i] ?? [];
      const n = action.choice;
      if (n === undefined || !Number.isInteger(n) || n < 0 || n >= q.choices.length || attempts.includes(n)) return progress;
      work.answers[i] = [...attempts, n];
    }
  }
  return {...progress, work: {...progress.work, [step.id]: work}};
}
