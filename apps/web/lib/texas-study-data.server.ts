import 'server-only';
import {reviewCodes, retestMatches, validField, type PilotData} from './texas-pilot';
import {unitHref, type StudyCard, type StudyFeedback, type StudyLesson} from './texas-study';

// Finance spans three units. Stable URLs use the position within each unit,
// independent of how the pilot groups activities into teaching paths.
export function studyCards(pilot:PilotData):StudyCard[] {
  const positions=new Map<string,number>();
  return pilot.topics.flatMap(topic=>topic.steps.map(s=>{
    const n=(positions.get(s.unit)??0)+1;
    positions.set(s.unit,n);
    return {id:s.id,grade:s.grade,unit:s.unit,unitTitle:s.unitTitle,title:s.lessonTitle,
      objective:s.title,codes:s.codes,revision:s.revision,
      href:unitHref(s.unit)+'/lesson-'+String(n).padStart(2,'0')};
  })).sort((a,b)=>a.href.localeCompare(b.href));
}

export function studyLesson(pilot:PilotData, cards:StudyCard[], card:StudyCard):StudyLesson {
  const topic=pilot.topics.find(t=>t.steps.some(s=>s.id===card.id))!;
  const s=topic.steps.find(step=>step.id===card.id)!;
  const task=s.retest!;
  const tracks:StudyLesson['tracks']={};
  for(const a of [s,...s.questions,task])for(const key of a.clip)tracks[key]=pilot.tracks[key];
  const prior=reviewCodes(s);
  // Send only this lesson's learner content. The worked example is interactive.
  // Exercise keys, scoring rubrics, source pages and teacher guides stay here.
  return {card,lab:topic.lab,tracks,siblings:cards.filter(c=>c.unit===card.unit),
    prior:cards.filter(c=>c.id!==s.id&&c.codes.some(code=>prior.includes(code))),
    step:{id:s.id,revision:s.revision,unit:s.unit,grade:s.grade,codes:s.codes,unitTitle:s.unitTitle,
      lessonTitle:s.lessonTitle,title:s.title,short:s.short,board:s.board,terms:s.terms,cues:s.cues,
      clip:s.clip,prompt:s.prompt,concept:s.concept,
      questions:s.questions.map(({id,kind,prompt,choices,hint,clip})=>({id,kind,prompt,choices,hint,clip})),
      retest:{id:task.id,prompt:task.prompt,clip:task.clip,fields:task.fields.map(({label})=>({label}))}}};
}

// Stateless feedback only. No self-study request awards a school grade.
export function checkPractice(pilot:PilotData,input:unknown):StudyFeedback|null {
  if(!input || typeof input!=='object' || Array.isArray(input) ||
     Object.keys(input).length!==4 || !['step','revision','question','response'].every(k=>Object.hasOwn(input,k)))return null;
  const {step,revision,question,response}=input as Record<string,unknown>;
  const s=pilot.topics.flatMap(t=>t.steps).find(item=>item.id===step);
  if(!s||revision!==s.revision||typeof question!=='string')return null;
  if(s.retest&&question===s.retest.id){
    if(!Array.isArray(response)||response.length!==s.retest.fields.length||
       !s.retest.fields.every((_,j)=>validField(s,j,response[j])))return null;
    return {correct:retestMatches(s,response),why:s.retest.why};
  }
  const q=s.questions.find(item=>item.id===question);
  if(!q||typeof response!=='number'||!Number.isInteger(response)||response<0||response>=q.choices.length)return null;
  return response===q.answer?{correct:true,why:q.why}:{correct:false};
}
