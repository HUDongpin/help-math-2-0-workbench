'use client';
import {sourceQuestionAudioAssets} from './source-lesson-audio';
import React, {useEffect, useState} from 'react';
import {createPortal} from 'react-dom';
import type {AnimationModule, AnimationRendererProps} from './contract';
import {createSourceStaticCanvasCandidate, type SourceStaticCanvasCandidateConfig} from './source-static-canvas-candidate';
import {assertSourceLessonDataFor, type SourceLessonData} from './source-lesson-data';
import {reviewedQuizDrawing} from './quiz-math';
import {sourceQuizOrder} from './source-quiz-sequence';
import {SourceQuestionAudioControls} from './source-question-audio-controls';
import {useSavedQuiz, type SavedQuiz} from './quiz-record';

type Question = {number: number; frame: number; correct: number; audioRoles: (string | null)[]};
type Contract = {canvasConfig: SourceStaticCanvasCandidateConfig; frameDomain: string; sourceSwfSha256: string; selection: string; presentedCount: number; questions: Question[]};
type QuizState = {seed: number; order: readonly number[]; responses: readonly number[]; cursor: number};
type QuizAction = {type: 'answer'; option: number} | {type: 'next'} | {type: 'reset'};
const buttonStyle = {minHeight:44,minWidth:44,padding:'8px 14px',border:'2px solid #0758ba',borderRadius:8,background:'#fff',color:'#073b75',font:'600 16px system-ui'};
/** Only independently source-bound entries in the generated allowlist are interactive. */
export function withSourceQuiz(module: AnimationModule, lessonData: SourceLessonData | undefined): AnimationModule {
  if (!lessonData) return module;
  const found = assertSourceLessonDataFor(lessonData, module.key).quiz[module.key] as Contract | undefined;
  if (!found) return module;
  const contract: Contract = found;
  const lesson: SourceLessonData = lessonData;
  const visual = createSourceStaticCanvasCandidate(contract.canvasConfig);
  const Base = visual.Renderer;
  const random = contract.selection === 'random-without-replacement';
  const correctOption = (number: number) => contract.questions.find(q=>q.number === number)!.correct;
  const quiz: SavedQuiz<QuizState, QuizAction> = {
    animationId: module.key,
    answers: ['answer', 'next'],
    create: seed => ({seed, responses: [], cursor: 0,
      order: sourceQuizOrder(contract.questions.map(q=>q.number), contract.presentedCount, random, seed)}),
    reduce: (state, action) => {
      const answered = state.responses.length > state.cursor;
      if (action.type === 'answer' && !answered && state.cursor < state.order.length && [1,2,3,4].includes(action.option))
        return {...state, responses: [...state.responses, action.option]};
      if (action.type === 'next' && answered) return {...state, cursor: state.cursor + 1};
      return state;
    },
    progress: ({order, responses}) => ({answered: responses.length, total: order.length,
      correct: responses.filter((option, i) => option === correctOption(order[i])).length}),
  };
  function Session(props: AnimationRendererProps) {
    const [{seed, order, responses, cursor}, dispatch] = useSavedQuiz(quiz, {
      enabled: !(props.requirementId && props.traceId && props.entryStateSha256), replay: props.replay, seed: props.seed + (random ? (props.replay ?? 0) : 0)});
    const [target, setTarget] = useState<HTMLElement | null>(null);
    const spanish = (props.uiLanguage ?? props.lang) === 'es';
    const finished = cursor === order.length;
    const question = contract.questions.find(q=>q.number === order[Math.min(cursor,order.length-1)])!;
    const selected = responses[cursor];
    const stop = () => props.onLessonHostRequest?.({type:'stop-audio'});
    useEffect(() => { if(props.paused) props.onLessonHostRequest?.({type:'stop-audio'}); }, [props.paused,props.onLessonHostRequest]);
    useEffect(() => {setTarget(props.pageInteractionCompanionTargetId ? document.getElementById(props.pageInteractionCompanionTargetId) : null);},[props.pageInteractionCompanionTargetId]);
    const state = visual.getFrameState(question.frame,{...props,lang:'en',scenario:'source-static-frame',frameDomain:contract.frameDomain});
    const drawing = props.entryStateSha256 ? null :
      reviewedQuizDrawing(module.key, contract.sourceSwfSha256, question.number, spanish);
    const controls = <section data-source-quiz={module.key} data-source-question={finished ? 'complete' : question.number}
      data-source-question-frame={question.frame} data-source-selection-seed={seed} aria-label={spanish ? 'Actividad de preguntas' : 'Question activity'}
      style={{padding:12,background:'#f6faff',color:'#123',width:'100%',boxSizing:'border-box'}}>
      {props.reducedMotion && <p role="status">{spanish ? 'Movimiento reducido.' : 'Reduced motion is enabled.'}</p>}
      <p aria-live="polite">{finished ? (spanish ? 'Actividad completada' : 'Activity complete') :
        `${spanish ? 'Pregunta' : 'Question'} ${cursor+1} / ${order.length}`}</p>
      {!finished && <>
        <div role="group" aria-label={spanish ? 'Seleccionar respuesta' : 'Select answer'} style={{display:'flex',flexWrap:'wrap',gap:10}}>
          {[1,2,3,4].map(option=><button key={option} type="button" style={buttonStyle} disabled={selected !== undefined}
            aria-pressed={selected===option} onClick={()=>{stop();dispatch({type:'answer',option});}}>
            {spanish ? 'Respuesta' : 'Answer'} {'ABCD'[option-1]}</button>)}
        </div>
        <SourceQuestionAudioControls lessonData={lesson} animationId={module.key} questionNumber={question.number} enabled runtime={{...props,paused:false}} />
        {question.audioRoles.some(role=>role!==null&&!sourceQuestionAudioAssets(lesson,module.key,question.number,spanish?'es':'en').some(asset=>asset.option===role)) && <p style={{fontSize:13}}>{spanish ? 'Las opciones sin botón de audio no tienen una grabación disponible.' : 'Options without an audio button have no recording available.'}</p>}
        {selected !== undefined && <div role="status"><p>{selected===question.correct ? (spanish?'Correcto':'Correct') : (spanish?'Incorrecto':'Incorrect')} — {spanish?'Respuesta correcta':'Correct answer'}: {'ABCD'[question.correct-1]}</p>
          <button type="button" style={buttonStyle} onClick={()=>{stop();dispatch({type:'next'});}}>{spanish?'Siguiente pregunta':'Next question'}</button></div>}
      </>}
      {finished && <p>{quiz.progress({seed,order,responses,cursor}).correct} / {order.length}</p>}
      <button type="button" style={{...buttonStyle,marginTop:10}} onClick={()=>{stop();dispatch({type:'reset'});props.onReplay?.();}}>{spanish?'Repetir':'Replay activity'}</button>
    </section>;
    return <><div data-source-quiz-visual={module.key} style={{height:"100%",width:"100%"}}>{drawing ?? <Base {...props} lang="en" scenario="source-static-frame" frame={question.frame} frameDomain={contract.frameDomain} state={state}/>}</div>{target?createPortal(controls,target):controls}</>;
  }
  function Renderer(props: AnimationRendererProps) {return <Session key={`${props.replay ?? 0}:${props.uiLanguage ?? props.lang}:${props.seed}`} {...props}/>;}
  return Object.freeze({...module,transport:undefined,Renderer});
}
