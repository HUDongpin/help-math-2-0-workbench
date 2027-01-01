'use client';

import {ArrowRight, BookOpen, Check, CircleCheck, Lightbulb, Orbit, RotateCcw, Star, Volume2} from 'lucide-react';
import {useRouter} from 'next/navigation';
import {useEffect, useRef, useState} from 'react';

import {
  LegacyResponsiveLessonShell,
  type LegacyLessonShellVisualSkin,
  type LessonShellTool,
} from '@/components/legacy-responsive-lesson-shell';
import {Link} from '@/i18n/navigation';
import {
  FRESH_SET, adjacentTopic, galaxyHref, lessonHref, lastPage, nextPageIndex, pilotStats, stepDone, reviewCodes, reviewStep, supportHref,
  type PilotAction, type PilotData, type PilotProgress, type PilotQuestion, type PilotTopic,
} from '@/lib/texas-pilot';
import {freshOpen, freshPage, pathHold, pathLimit, type PathHold} from '@/lib/adaptive-path';
import {estimateSkill} from '@/lib/skill-mastery';
import type {NovaClientCapabilities} from '@/lib/nova-capabilities';
import {texasTutorPage} from '@/lib/texas-nova';
import {lessonLearner} from '@/lib/texas-learners';
import {useTrialDemo} from '@/components/auth/trial-demo';

import {unitHref,type StudyLesson} from '@/lib/texas-study';
import {TrialTool} from './investigation-figure';
import {InvestigationLab} from './investigation-lab';
import {FinanceLab} from './finance-lab';
import {AdditionLab} from './addition-lab';
import {ProductsLab} from './products-lab';
import {AnglesLab} from './angles-lab';
import {PatternsLab} from './patterns-lab';
import {DecimalsLab} from './decimals-lab';
import {TimeDataLab} from './time-data-lab';
import {FractionsLab} from './fractions-lab';
import {GardenTransfer} from './garden-transfer';
import {DivisionLab} from './division-lab';
import {MeasurementLab} from './measurement-lab';
import {MultiplicationLab} from './multiplication-lab';
import {PlaceValueLab} from './place-value-lab';
import {IndependentTask} from './independent-task';
import {FreshTask} from './fresh-question';
import {GeometryDataLab} from './geometry-data-lab';
import {QuestionFigure} from './question-figure';
import {useSpanishSupport} from '@/hooks/use-spanish-support';
import {useTexasProgress} from './use-texas-progress';
import styles from './texas-lesson.module.css';

const labs = {'geometry-data':GeometryDataLab, finance:FinanceLab, 'place-value':PlaceValueLab,
  addition:AdditionLab, multiplication:MultiplicationLab, division:DivisionLab, measurement:MeasurementLab,
  products:ProductsLab, angles:AnglesLab, fractions:FractionsLab,
  'time-measures':TimeDataLab, 'category-graphs':TimeDataLab, decimals:DecimalsLab, patterns:PatternsLab};

type Props = {pilot:PilotData; topic:PilotTopic; locale:'en'|'es'; requestedCode?:string; requestedPage?:number; review?:string; novaCapabilities?:NovaClientCapabilities};
const localPath=(lang:'en'|'es',href:string)=>lang==='es'?'/es'+(href.startsWith('/texas')?href:href.slice(1)):href;
type SessionProps = Props & {
  study?:StudyLesson & {busy:boolean; result?:boolean; completed:string[]; status:string};
  progress:PilotProgress; record:(event:PilotAction)=>void; temporary:boolean;
};
const skin: LegacyLessonShellVisualSkin = {
  presentation:'modern-wide',layoutId:'help-math-modern-my-lesson-page-only-v1',
  authoredStage:{width:800,height:600},chromeHeaderHeight:0,chromeFooterHeight:0,
  chromeAsset:'',chromeEvidence:'product-owned-modern-my-lesson',
  controlAssets:{kind:'unresolved-modern-functional-equivalent',reason:'Native Texas learning activities'},
};

export function TexasLesson(props: Props) {
  const learner=lessonLearner(useTrialDemo()).id;
  const {ready,...state}=useTexasProgress(props.pilot,props.locale,learner);
  if (!ready) return <main id="main-content" aria-busy="true" className={styles.loading}>
    {props.locale==='es'?'Preparando tu lección…':'Getting your lesson ready…'}
  </main>;
  // Signing in or out opens that person's own work.
  return <LessonSession key={learner} {...props} {...state}/>;
}

// The furthest page open on a step, counting new questions after the check.
function lastOpenPage(topic:PilotTopic,index:number,progress:PilotProgress) {
  const step=topic.steps[index];
  if(!step)return 0;
  const answered=progress.work[step.id]?.fresh?.length??0, open=freshOpen(topic,index,progress);
  return answered||open ? freshPage(step,progress)-(open?0:1) : nextPageIndex(step,progress);
}

// Where a lesson link opens. Only the held step jumps to its new questions.
export function locationFor({requestedCode,requestedPage,topic,progress}:
  Pick<SessionProps,'requestedCode'|'requestedPage'|'topic'|'progress'>) {
  const limit=pathLimit(topic,progress);
  const held=pathHold(topic,progress);
  const requested=topic.steps.findIndex(s=>s.codes.includes(requestedCode??''));
  const index=requested>=0 && requested<=limit ? requested : limit;
  const target=topic.steps[index];
  const lastOpen=target ? nextPageIndex(target,progress) : 0;
  const page=requested===index && requestedPage!==undefined && requestedPage<=lastOpen
    ? requestedPage : target && freshOpen(topic,index,progress) && (held?.index===index || Number(requestedPage)>lastPage(target))
    ? freshPage(target,progress) : index===limit && !held ? lastOpen : 0;
  return {index,page};
}

export function LessonSession(props: SessionProps) {
  const study=props.study;
  const {topic,locale,progress}=props;
  const [cursor,setCursor]=useState(()=>locationFor(props));
  const [volume,setVolume]=useState(.85);
  const [notice,setNotice]=useState('');
  const es=locale==='es';
  const limit=pathLimit(topic,progress);
  const hold=pathHold(topic,progress);
  const index=Math.min(limit,cursor.index);
  const step=topic.steps[index];
  const max=lastOpenPage(topic,index,progress);
  // A teacher's decision can bring the path back. Start that step at its example.
  const page=hold && cursor.index>limit ? 0 : Math.min(cursor.page,max);
  const [attempt,setAttempt]=useState(0);
  function move(to:number,position=0) {
    const target=topic.steps[to];
    if(to<0 || to>limit || (target && position>lastOpenPage(topic,to,progress))) {
      setNotice(hold && to>limit ? (es?'Termina el repaso de este paso antes de avanzar.':'Finish the review in this step before you move ahead.')
        : es?'Completa la actividad actual para avanzar.':'Finish your current activity to move ahead.');
      return;
    }
    setNotice('');
    setCursor({index:to,page:position});
    setAttempt(value=>value+1);
    const url=study ? study.card.href+(target?'?part='+(position+1):'')
      : lessonHref(topic.id,target?.codes[0],target ? position : undefined);
    window.history.replaceState(null,'',localPath(locale,url));
    window.scrollTo({top:0,behavior:'instant'});
  }
  if(!step) {
    const score=pilotStats(topic.steps,progress);
    const garden=topic.steps.find(s=>s.unit==='4-07' && s.codes.includes('4.5D'));
    const nextCard=study?.siblings[study.siblings.findIndex(c=>c.id===study.card.id)+1];
    const pending=topic.steps.filter(s=>progress.work[s.id]?.guidedRevision);
    const following=adjacentTopic(props.pilot,topic);
    return <main className={styles.end} id="main-content" data-texas-finished={topic.id}>
      <section>
        <span className={styles.star}><Star size={48} fill="currentColor" aria-hidden="true"/></span>
        <p>Texas TEKS &nbsp; · &nbsp; {topic.title[es?1:0]}</p>
        <h1>{pending.length ? (es?'Conservas tus estrellas':'Your stars are saved')
          : (es?'¡Lección terminada!':'Lesson complete!')}</h1>
        {study && <p>{props.temporary?(es?'El progreso solo está disponible en esta sesión.':'Progress is only available in this session.'):
          (es?'Práctica guardada en este navegador. No cuenta para tu calificación escolar.':'Practice saved in this browser. This does not count toward a school grade.')}</p>}
        {!study && !pending.length && <p>{es?'Has completado todos los pasos. Vuelve a la galaxia para ver tus estrellas.':
          'You finished every step. Head back to the galaxy to see your stars.'}</p>}
        <div className={styles.results}>
          <span><strong data-steps>{score.steps}/{topic.steps.length}</strong>{es?'Pasos':'Steps'}</span>
          <span><strong data-solved>{score.solved}/{score.total}</strong>{es?'Aciertos':'Solved'}</span>
          <span><strong data-first-try>{score.firstTry}</strong>{es?'A la primera':'First try'}</span>
          <span><strong data-retried>{score.retried}</strong>{es?'Tras corregir':'After retry'}</span>
        </div>
        {!study && topic.steps.some(s=>s.retest) && <p data-submissions={topic.steps.filter(s=>progress.work[s.id]?.retest).length}>
          {pending.length ? <>
            {es?'Nuevas comprobaciones independientes pendientes':'New independent checks due'} · {pending.length}
            <button type="button" className={styles.again}
              onClick={()=>move(topic.steps.indexOf(pending[0]),lastPage(pending[0]))}>
              {es?'Abrir':'Open'} {pending[0].lessonTitle[es?1:0]} · {pending[0].codes.join(' / ')} <ArrowRight size={18} aria-hidden="true"/>
            </button>
          </> : es?'Entregaste las comprobaciones independientes. Explica tu razonamiento a tu docente.':
            'Your independent checks are saved. Share your reasoning with your teacher.'}
        </p>}
        {garden && <GardenTransfer locale={locale} response={progress.work[garden.id]?.garden}
          submit={values=>props.record({type:'garden',topic:topic.id,step:garden.id,values})}/>}
        {(topic.id==='products4'||topic.id==='decimals4')&&<p>
          <Link prefetch={false} className={styles.again} data-continue-404 href={galaxyHref('patterns4')}>
            {es?'4-04 · Problemas de varios pasos y patrones':'4-04 · Multi-step problems and patterns'} <ArrowRight size={18} aria-hidden="true"/>
          </Link>
        </p>}
        {(topic.id==='products4'||topic.id==='angles4') && <p>
          <Link className={styles.again} data-continue-407 href={galaxyHref('geometry')}>
            {es?'4-07 · Aplicar las fórmulas de perímetro y área':'4-07 · Apply perimeter and area formulas'}
            <ArrowRight size={18} aria-hidden="true"/>
          </Link>
        </p>}
        {topic.id==='place4'&&<p>
          <Link prefetch={false} className={styles.again} data-continue-402 href={galaxyHref('decimals4')}>
            {es?'4-02 · Explorar decimales y fracciones':'4-02 · Explore decimals and fractions'} <ArrowRight size={18} aria-hidden="true"/>
          </Link>
        </p>}
        {topic.id==='decimals4'&&<p>
          <Link prefetch={false} className={styles.again} data-continue-403 href={galaxyHref('products4')}>
            {es?'4-03 · Multiplicar y dividir':'4-03 · Multiply and divide'} <ArrowRight size={18} aria-hidden="true"/>
          </Link>
        </p>}
        {topic.id==='time3' && <p>
          <Link className={styles.again} data-continue-308 href={galaxyHref('charts3')}>
            {es?'3-08 · Organizar los datos en una gráfica':'3-08 · Organize data in a graph'}
            <ArrowRight size={18} aria-hidden="true"/>
          </Link>
        </p>}
        {following&&<p><Link className={styles.again} data-following-path={following.id} prefetch={false} href={galaxyHref(following.id)}>
          {following.steps[0].unit} · {following.title[es?1:0]} <ArrowRight size={18} aria-hidden="true"/>
        </Link></p>}
        {nextCard && <p><Link prefetch={false} className={styles.primary} href={nextCard.href}>
          {es?'Siguiente lección':'Next lesson'} · {nextCard.title[es?1:0]} <ArrowRight size={18} aria-hidden="true"/>
        </Link></p>}
        <Link prefetch={false} className={styles.primary} data-back-galaxy href={study?unitHref(study.card.unit):galaxyHref(topic.id)}>
          <Orbit size={20} aria-hidden="true"/>{es?'Volver a la galaxia':'Back to Galaxy'}<ArrowRight size={18} aria-hidden="true"/>
        </Link>
        <button type="button" className={styles.again} onClick={()=>move(0)}>
          <RotateCcw size={16}/>{es?'Repasar la lección':'Review lesson'}</button>
      </section>
    </main>;
  }
  return <Activity key={step.id+'-'+page+'-'+attempt} {...props}
    hold={hold?.index===index?hold:null} index={index} page={page} move={move} volume={volume} setVolume={setVolume} notice={notice}/>;
}

type ActivityProps = SessionProps & {
  hold:PathHold|null;
  index:number; page:number; move:(step:number,page?:number)=>void;
  volume:number; setVolume:(volume:number)=>void; notice:string;
};

function Activity({
  pilot,topic,locale,progress,record,hold,index,page,move,study,volume,setVolume,notice,temporary,review:reviewCode,requestedCode,novaCapabilities,
}: ActivityProps) {
  const router=useRouter();
  const es=locale==='es', i=es?1:0;
  const t=(en:string,spanish:string)=>es?spanish:en;
  const main=topic.steps[index]!;
  const prior=reviewCode && requestedCode && main.codes.includes(requestedCode)
    ? reviewStep(pilot,main,reviewCode) : undefined;
  const step=prior??main;
  const code=step.codes[0]!;
  const lessonTitle=step.lessonTitle[i];
  const q:PilotQuestion|undefined=prior?undefined:step.questions[page-1];
  const independent=!prior && page===lastPage(step)?step.retest:undefined;
  const freshIndex=page-lastPage(step)-1;
  const fresh=prior?undefined:step.fresh?.[freshIndex];
  const work=prior?undefined:progress.work[step.id];
  const directoryIndex=study?study.siblings.findIndex(c=>c.id===step.id):index;
  const parent=study?study.card.href+'?part='+(page+1):lessonHref(topic.id,main.codes[0],page);
  const currentHref=prior?supportHref(topic.id,main.codes[0]!,reviewCode!,page):parent;
  const returnToTask=()=>router.replace(localPath(locale,parent));
  // A refresher belongs to its own unit, even while its return address
  // and progress record stay with the task that requested the review.
  const lab=prior?pilot.topics.find(t=>t.steps.some(s=>s.id===prior.id))!.lab:topic.lab;
  const Lab=lab==='investigation'?null:labs[lab];
  const recorded=work?.answers[page-1]??[];
  // A solved item can be practiced again without changing its recorded
  // result. Replay on an open item must keep every prior choice and hint.
  const [review,setReview]=useState<{tries:number[];hint:boolean}|null>(null);
  const tries=review?.tries??recorded;
  const hint=review?.hint??work?.hints.includes(page-1)??false;
  const [activeTool,setTool]=useState<LessonShellTool>(null);
  const spanishOn=useSpanishSupport();
  const [mapOpen,setMapOpen]=useState(false);
  const [replay,setReplay]=useState(0);
  const [beat,setBeat]=useState(0);
  const [explored,setExplored]=useState(false);
  const [evidence,setEvidence]=useState<Pick<Extract<PilotAction,{type:'explore'}>,'pegs'|'drawing'|'firstReason'|'investigation'>>({});
  const [played,setPlayed]=useState(false);
  const [running,setRunning]=useState(false);
  const [blocked,setBlocked]=useState(false);
  const audio=useRef<HTMLAudioElement>(null);
  const heading=useRef<HTMLHeadingElement>(null);
  const termsControl=useRef<HTMLButtonElement>(null);
  const freshAnswer=fresh&&work?.fresh?.[freshIndex];
  const example=!q && !independent && !fresh;
  const activity=fresh??independent??q??step;
  const clip=pilot.tracks[activity.clip[i]]!;
  const label=(text:string)=>({sourceLanguage:locale,text});
  // A review means working through the example again, not reopening it.
  const held=prior?null:hold;
  const needsReview=held?.stage==='review';
  const savedExample=example && work?.explored && replay===0 && !needsReview;
  const completed=fresh?freshAnswer!==undefined:independent?Boolean(work?.retest):q?tries.at(-1)===q.answer:Boolean(savedExample||played&&explored);
  const canContinue=completed && Boolean(prior || work?.explored);
  const lastQuestion=page===lastPage(main);
  const lastStep=index===topic.steps.length-1;
  const end=lastQuestion&&lastStep;
  const limit=pathLimit(topic,progress);
  const justReviewed=!prior && page===0 && work?.reviewedAt!==undefined && !needsReview && played && explored;
  const setStart=freshIndex-freshIndex%FRESH_SET;
  const setDone=Boolean(fresh) && freshIndex===setStart+FRESH_SET-1;
  const handoff=lastQuestion || justReviewed || setDone;
  const offer=Boolean(independent && work?.retest && !held && freshOpen(topic,index,progress) &&
    estimateSkill(step,work).status!=='mastered');
  const title=fresh?t('New questions','Preguntas nuevas'):prior?t('Review','Repaso'):independent?t('Independent check','Comprobación independiente'):q ? (q.kind!=='check'?t('Guided practice','Práctica guiada'):t('Quick check','Comprobación'))
    : t('Explore','Explora');
  // An independent check or a new question shows what the student can do alone,
  // so Nova opens there only after the answer. On a guided question Nova's
  // answer is saved as a hint, which keeps it out of the mastery estimate.
  const tutor=novaCapabilities?.text && !study && !prior && (!(independent||fresh) || completed)
    ? texasTutorPage(topic,activity.id,locale) : null;
  const summary=pilotStats(topic.steps,progress);
  const totalPages=topic.steps.reduce((n,s)=>n+lastPage(s)+1,0);
  const currentPage=topic.steps.slice(0,index).reduce((n,s)=>n+lastPage(s)+1,1)+Math.min(page,lastPage(main));
  const earned=summary.solved+topic.steps.filter(s=>progress.work[s.id]?.explored).length+
    topic.steps.filter(s=>progress.work[s.id]?.retest).length;
  const feedback=q && tries.length>0;
  const session={topic:topic.id,step:step.id};
  const backLabel=t('Back to ','Volver a ')+main.codes[0];
  const leave=held?.stage==='wait' || (setDone && !held && index+1<limit);
  const nextLabel=prior?backLabel:handoff&&leave?t('Back to Galaxy','Volver a la galaxia')
    :handoff&&needsReview?t('Review the example','Repasar el ejemplo')
    :handoff&&held?t('Try new questions','Probar preguntas nuevas')
    :justReviewed||setDone?(lastStep?t('Finish lesson','Terminar lección'):t('Next step','Paso siguiente')):end?t('Finish lesson','Terminar lección'):lastQuestion?t('Next step','Paso siguiente'):t('Next','Siguiente');

  useEffect(()=>{
    const node=audio.current!;
    const stop=()=>node.pause();
    const visible=()=>{if(document.hidden)stop();};
    window.addEventListener('pagehide',stop);
    document.addEventListener('visibilitychange',visible);
    heading.current?.focus({preventScroll:true});
    return ()=>{
      window.removeEventListener('pagehide',stop);
      document.removeEventListener('visibilitychange',visible);
      stop();
    };
  },[]);
  useEffect(()=>{if(audio.current)audio.current.volume=volume;},[volume]);

  function play() {
    const node=audio.current;
    if(!node)return;
    if(node.error)node.load();
    if(node.ended) {
      node.currentTime=0;
      setBeat(0);
    }
    setBlocked(false);
    void node.play().catch((error:Error)=>{
      if (audio.current===node && error.name!=='AbortError')setBlocked(true);
    });
  }
  function pause(paused:boolean) {
    if (paused) audio.current?.pause();
    else play();
  }
  function restart() {
    const node=audio.current;
    if(!node)return;
    node.pause();
    node.currentTime=0;
    setBeat(0);
    setPlayed(false);
    setExplored(false);
    setEvidence({});
    if(q && recorded.at(-1)===q.answer)setReview({tries:[],hint:false});
    setReplay(n=>n+1);
    play();
  }
  function choose(n:number) {
    if(!q || completed || tries.includes(n))return;
    audio.current?.pause();
    if(review)setReview({...review,tries:[...tries,n]});
    else record({...session,type:'answer',question:q.id,choice:n});
  }
  useEffect(()=>{
    if(!example || !completed)return;
    if(prior) record({topic:topic.id,step:main.id,type:'support',code:reviewCode!});
    else if(!work?.explored)record({topic:topic.id,step:step.id,type:'explore',...evidence});
    else if(needsReview)record({topic:topic.id,step:step.id,type:'review'});
  },[example,prior,needsReview,work,completed,record,topic.id,step.id,main.id,reviewCode,evidence]);
  function next(){
    if(!canContinue)return;
    if(prior)return returnToTask();
    if(handoff&&leave)return router.push(localPath(locale,galaxyHref(topic.id)));
    if(handoff&&needsReview)return move(index,0);
    if(handoff&&held)return move(index,freshPage(step,progress));
    if(handoff)move(index+1);
    else move(index,page+1);
  }
  const exit=()=>router.push(localPath(locale,study?unitHref(step.unit):'/'));
  const jump=(n:number)=>{
    if(study){
      setMapOpen(false);
      if(n!==directoryIndex)router.push(localPath(locale,study.siblings[n].href));
      else move(0,0);
      return;
    }
    if(prior)return returnToTask();
    move(n,n===limit&&!pathHold(topic,progress)?nextPageIndex(topic.steps[n]!,progress):0);
  };
  const related=reviewCodes(main).filter(c=>reviewStep(pilot,main,c));
  const stage=<div className={styles.activity} data-texas-stage={code} data-texas-id={activity.id}
    data-activity={prior?'review':fresh?'fresh':independent?'retest':q?.kind??'lab'} data-beat={beat} data-replay={replay}
    data-audio-ended={played} data-texas-complete={completed}>
    {/* The responsive host can remount a stage as its layout settles.
        Load on Play so navigation and resizing do not start discarded streams. */}
    <audio ref={audio} src={(study?'/texas-audio/':'/api/texas-pilot/audio/')+clip.name} preload="none" lang={locale}
      data-texas-audio={clip.sha256}
      onPlay={()=>setRunning(true)} onPause={()=>setRunning(false)}
      onTimeUpdate={event=>{
        const position=event.currentTarget.currentTime;
        if(example)setBeat(Math.max(0,clip.starts.filter(start=>start<=position).length-1));
      }}
      onError={()=>{setBlocked(true);setRunning(false);}}
      onEnded={()=>{setRunning(false);setPlayed(true);if(example)setBeat(2);}}
    />
    <div className={styles.top}>
      <Link prefetch={false} href={study?unitHref(step.unit):galaxyHref(topic.id)} data-lesson-galaxy><Orbit size={17} aria-hidden="true"/>{t('Knowledge Galaxy','Galaxia del conocimiento')}</Link>
      <span>{t('My lesson','Mi lección')} · {directoryIndex+1}/{study?.siblings.length??topic.steps.length}</span>
      <b>TEKS {step.codes.join(' / ')}</b>
      <button type="button" className={styles.words} data-texas-terms aria-expanded={activeTool==='key-terms'}
        ref={termsControl} onClick={()=>{
          audio.current?.pause();
          setMapOpen(false);
          setTool(activeTool==='key-terms'?null:'key-terms');
        }}>
        <BookOpen aria-hidden="true" size={16}/>{t('Key terms','Términos clave')}
      </button>
      {spanishOn&&<Link prefetch={false} data-texas-language locale={es?'en':'es'} href={currentHref}
        aria-label={es?'Cambiar a inglés':'Switch to Spanish'}>{es?'EN':'ES'}</Link>}
    </div>
    <div className={styles.row}>
      <div>
        <small>{title} · {prior?t('Grade ','Grado ')+step.grade:fresh?(freshIndex-setStart+1)+'/'+FRESH_SET:(page+1)+'/'+(lastPage(step)+1)}</small>
        <h1 ref={heading} tabIndex={-1}>{lessonTitle}</h1>
        <p className={styles.objective}>{step.title[i]}</p>
      </div>
      <button type="button" className={styles.listen} data-texas-listen onClick={()=>pause(running)}>
        <Volume2 size={19} aria-hidden="true"/>
        {running?t('Pause','Pausar'):blocked?t('Retry audio','Reintentar audio'):!example?t('Read aloud','Leer en voz alta'):
          played?t('Listen again','Escuchar de nuevo'):t('Play lesson','Reproducir')}
      </button>
    </div>
    {temporary&&<p className={styles.warning}>{t('Progress is available in this session only.','El avance solo está disponible en esta sesión.')}</p>}
    {study && <small>{t('Self-study · Progress on this browser only','Estudio individual · Avance solo en este navegador')}</small>}
    {study?.status && <p role="status" className={styles.warning}>{study.status}</p>}
    {notice && <p className={styles.warning} role="status">{notice}</p>}
    {blocked && <p role="alert" className={styles.warning}>
      {t('The audio could not play. Select Retry audio.','No se pudo reproducir el audio. Selecciona Reintentar audio.')}</p>}
    {prior && <div className={styles.bridge} data-review-from={main.codes[0]}>
      <span>{t('Practice only. Your original work is saved.','Solo práctica. Tu trabajo original está guardado.')}</span>
      <Link data-return-task href={parent}>{backLabel}</Link>
    </div>}
    {held && <p className={styles.warning} role="status" data-path-hold={held.by} data-path-stage={held.stage}>
      {held.stage==='wait' ? t('Review finished. Show your teacher what you found. Your teacher will open the next step.',
        'Repaso terminado. Muéstrale a tu docente lo que encontraste. Tu docente abrirá el paso siguiente.')
        : held.stage==='check' ? t('Three new questions show what you know now.','Tres preguntas nuevas muestran lo que sabes ahora.')
        : held.by==='teacher' ? t('Your teacher asked you to work through this example again.','Tu docente te pide que trabajes este ejemplo otra vez.')
        : t('Work through the example once more. Then try three new questions.','Trabaja el ejemplo una vez más. Después prueba tres preguntas nuevas.')}
    </p>}
    {fresh ? <FreshTask key={fresh.id} question={fresh} locale={locale} response={freshAnswer}
      result={setDone&&completed?{total:FRESH_SET,correct:step.fresh!.slice(setStart,setStart+FRESH_SET)
        .filter((item,n)=>work?.fresh?.[setStart+n]===item.answer).length}:undefined}
      onAnswer={value=>{
        audio.current?.pause();
        record({...session,type:'fresh',question:fresh.id,value});
      }}/>:independent ? <IndependentTask busy={study?.busy} checked={study?.result} step={step} locale={locale} response={work?.retest} draft={work?.draft}
      onDraft={values=>record({...session,type:'draft',question:independent.id,values})}
      onSubmit={values=>{
        audio.current?.pause();
        record({...session,type:'submit',question:independent.id,values});
      }}/>:!q ? <>
      <p className={styles.cue} data-texas-cue={beat} aria-live="polite">{step.cues[beat]![i]}</p>
      {step.board?<InvestigationLab key={replay} step={step} locale={locale} beat={beat}
        saved={savedExample?work?.investigation:undefined}
        onExplore={investigation=>{setEvidence({investigation});setExplored(true);}}/>:
      Lab&&<Lab key={replay} code={code} locale={locale} beat={beat} savedPegs={savedExample?work?.pegs:undefined}
        savedDrawing={savedExample?work?.drawing:undefined} savedReason={savedExample?work?.firstReason:undefined}
        onExplore={(result?:string[]|number[]|number)=>{
          if(typeof result==='number')setEvidence({firstReason:result});
          else if(result && (lab==='angles'||lab==='fractions'||lab==='time-measures'||lab==='category-graphs'||lab==='decimals'||lab==='patterns'))setEvidence({drawing:result as number[]});
          else if(result && lab==='measurement')setEvidence({pegs:result as string[]});
          setExplored(true);
        }}/>}
      <div className={styles.stageStatus} role="status">
        {savedExample && !played ? t('Example complete. Play it again or continue.','Ejemplo completado. Puedes verlo de nuevo o continuar.') :
          prior && completed?t('Review complete. Return to your task.','Repaso completado. Vuelve a tu actividad.'):
          completed?<><CircleCheck size={19} aria-hidden="true"/>{t('Ready for the next activity.','Ya puedes continuar.')}</>:
          played?t('Try the activity above to unlock Next.','Resuelve la actividad para continuar.'):
          running?t('Follow the model as you listen.','Sigue el modelo mientras escuchas.'):
          t('Press Play to start or continue.','Pulsa Reproducir para empezar o continuar.')}
      </div>
    </> : <section className={styles.question} key={replay} data-question-kind={q.kind}>
      {q.kind==='check'?<p className={styles.stem}>{step.prompt[i]}</p>:
        q.kind==='warmup'?<small className={styles.bankRef}>{t('Texas warm-up','Actividad inicial de Texas')}</small>:
        <small className={styles.bankRef}>{t('Adapted practice','Práctica adaptada')}{!study&&' · '+q.source}</small>}
      {q.kind==='check'&&(code==='7.6B'||code==='8.11C')&&<TrialTool code={code} locale={locale}/>}
      <QuestionFigure id={q.id} code={code} locale={locale} dots={work?.dots}
        onPlot={stepDone(step,progress)?undefined:dots=>record({...session,type:'plot',dots})}/>
      <fieldset>
        <legend>{q.prompt[i]}</legend>
        {q.choices.map((choice,n)=><button key={n} type="button" data-choice={n}
          className={styles.choice} disabled={study?.busy||completed||tries.includes(n)}
          data-result={tries.includes(n)?q.answer===n?'right':'wrong':undefined}
          onClick={()=>choose(n)}>
          <span>{String.fromCharCode(65+n)}</span><strong>{choice[i]}</strong>
          {tries.includes(n)&&<span>{q.answer===n?<Check aria-label={t('Correct','Correcto')} size={21}/>:'×'}</span>}
        </button>)}
      </fieldset>
      {!completed && !hint && <button className={styles.hint} type="button" data-texas-hint onClick={()=>{
        if(review)setReview({...review,hint:true});
        else record({...session,type:'hint',question:q.id});
      }}><Lightbulb size={16} aria-hidden="true"/>{t('Show a hint','Ver una pista')}</button>}
      {!completed && !hint && tutor && <p className={styles.tutorNote} data-tutor-counts>{t('Help from Nova Tutor also counts as a hint.','La ayuda de Nova Tutor también cuenta como pista.')}</p>}
      <div aria-live="polite" role="status" className={styles.feedback}
        data-feedback={completed?'correct':feedback?'retry':hint?'hint':'none'}>
        {completed ? <><b>{t('Correct!','¡Correcto!')}</b> {q.why[i]}</> :
          (hint||feedback) && <><b>{feedback?t('Try another answer.','Prueba otra respuesta.'):t('Hint','Pista')}</b> {hint && q.hint[i]}</>}
      </div>
    </section>}
    {study && example && study.prior.length>0 && <nav className={styles.supportLinks} aria-label={t('Review','Repaso')}>
      <strong>{t('Need a review?','¿Quieres repasar?')}</strong>
      {study.prior.map(c=><Link prefetch={false} key={c.id} href={c.href}>{c.codes.join(' / ')} · {c.title[i]}</Link>)}
    </nav>}
    {offer && <div className={styles.bridge} data-fresh-offer>
      <span>{t('Want to show what you know? Try three new questions.','¿Quieres mostrar lo que sabes? Prueba tres preguntas nuevas.')}</span>
      <button type="button" className={styles.again} onClick={()=>move(index,freshPage(step,progress))}>
        {t('Try new questions','Probar preguntas nuevas')}</button>
    </div>}
    {!prior && !independent && !fresh && related.length>0 && (!q || (!completed && (hint || feedback))) &&
      <nav className={styles.supportLinks} aria-label={t('Review earlier skills','Repasar conocimientos previos')}>
        <strong>{t('Need a review?','¿Quieres repasar?')}</strong>
        {related.map(c=><Link key={c} data-review-prior={c} href={supportHref(topic.id,code,c,page)}>
          {c} · {reviewStep(pilot,main,c)?.lessonTitle[i]}
        </Link>)}
      </nav>}
  </div>;

  const directory=<div className="lesson-shell2__map-content"><div className={styles.directory}>
    {study?study.siblings.map((c,n)=><button type="button" key={c.id} data-map-code={c.codes[0]}
      aria-current={n===directoryIndex?'step':undefined} onClick={()=>jump(n)}>
      {n+1}. {c.title[i]} <span>TEKS {c.codes.join(' / ')}</span>
    </button>):topic.steps.map((s,n)=><button type="button" key={s.id} data-map-code={s.codes[0]}
      disabled={n>limit} aria-current={n===index?'step':undefined} onClick={()=>jump(n)}>
      {n+1}. {s.lessonTitle[i]} <span>TEKS {s.codes.join(' / ')}</span>
    </button>)}
  </div></div>;
  return <div className={styles.host} data-texas-lesson={topic.id} data-pilot-revision={pilot.revision}>
    <LegacyResponsiveLessonShell
      activeTool={activeTool} audioAvailable backgroundCompanionVisible={false}
      calculatorEvidence={{behaviorKind:'modern-support-only'}} candidateMode={false}
      completionLabel={study?lessonTitle:topic.title[i]} completionPercent={Math.floor(100*earned/totalPages)}
      courseContext={{courseTitle:label(topic.title[i]),pageTitle:label(lessonTitle),section:{title:label(title)}}}
      courseHref={currentHref} currentAnimationId={activity.id} currentPage={currentPage}
      gradeLessonLabel={t('Grade','Grado')+' '+step.grade+' · Texas TEKS'}
      helpPanel={<p>{t('Listen to the example and try the model. Then solve each question. Replay restarts this activity. Your results stay on this browser.',
        'Escucha el ejemplo y prueba el modelo. Luego resuelve cada pregunta. Repetir reinicia la actividad. Los resultados se guardan en este navegador.')}</p>}
      idPrefix={'texas-'+topic.id}
      keyTermsPanel={<dl className={styles.terms} data-texas-words={code}>
        {step.terms.map(([term,definition])=><div key={term[0]}>
          <dt lang={locale}>{term[i]}</dt><dd lang={locale}>{definition[i]}</dd>
          {(es||spanishOn)&&<dd lang={es?'en':'es'} className={styles.translation}>
            <small>{es?'English':'Español'}</small><b>{term[1-i]}</b><span>{definition[1-i]}</span>
          </dd>}
        </div>)}
      </dl>}
      sections={study?study.siblings.map((c,n)=>({
        code:String(n+1),title:c.title[i],titleLanguage:locale,subtitle:'TEKS '+c.codes.join(' / '),onSelect:()=>jump(n),
        state:directoryIndex===n?'current':study.completed.includes(c.id)?'complete':'upcoming',
      })):topic.steps.map((s,n)=>({
        code:String(n+1),title:s.lessonTitle[i],titleLanguage:locale,subtitle:'TEKS '+s.codes.join(' / '),onSelect:()=>jump(n),
        state:index===n?'current':stepDone(s,progress)?'complete':'upcoming',
      }))}
      sectionProgress={{code:String(directoryIndex+1),label:main.lessonTitle[i]+' · TEKS '+main.codes.join(' / '),
        currentPage:fresh?freshIndex-setStart+1:page+1,totalPages:fresh?FRESH_SET:lastPage(main)+1,
        onPageSelect:n=>prior?returnToTask():move(index,fresh?lastPage(main)+setStart+n:n-1)}}
      locale={locale} mapOpen={mapOpen} mapPanel={directory}
      narrationStatus={blocked?'blocked':running?'playing':'idle'}
      nextControlLabel={nextLabel} nextLabel={nextLabel} nextDisabled={!canContinue}
      onMapOpenChange={setMapOpen} onNarrationToggle={()=>pause(running)}
      onHeaderBack={exit} onExit={exit} onNext={next}
      onPausedChange={pause} onPlaybackResumeFromInspection={play}
      onPlaybackSeek={()=>{}} onPrevious={()=>prior?returnToTask():page?move(index,page-1):index>0&&move(index-1,lastPage(topic.steps[index-1]!))}
      onReplay={restart} onToolChange={tool=>{
        if(!tool && activeTool==='key-terms')termsControl.current?.focus({preventScroll:true});
        setTool(tool);
      }} onVolumeChange={setVolume}
      pageComplete={completed} pageHeading={<span>{lessonTitle} · TEKS {step.codes.join(' / ')}</span>} paused={!running}
      playbackFrame={beat+1} playbackFrameCount={clip.starts.length}
      playbackFrameDomain="texas-narration-cues" playbackInspectionActive={false}
      playbackSeekAvailable={false} playbackStepFrames={1} playbackTransportMode="none"
      previousDisabled={!prior&&page===0&&index===0}
      releaseBoundary={{currentJsCandidate:false,currentJsPageCount:0,publicRelease:false,
        releaseId:study?'texas-study-'+step.id:'texas-pilot-'+topic.id,requiredMemberCount:0,strictCompleteMemberCount:0,strictCompletion:false}}
      runtimeAvailable stage={stage} status={null} totalPages={totalPages}
      novaCapabilities={novaCapabilities} tutorContext={tutor?.context}
      tutorSkillLevel={tutor?estimateSkill(main,work).status:undefined}
      tutorPageAnswered={Boolean(tutor?.context.assessment && completed)}
      onTutorAnswered={q&&!review?()=>record({...session,type:'hint',question:q.id}):undefined}
      visualSkin={{...skin,activityLabel:title+' · '+step.codes.join(' / ')}} volume={volume}
    />
  </div>;
}

