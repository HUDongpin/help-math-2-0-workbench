import {createRoot} from 'react-dom/client';
import {useLayoutEffect,useRef,useState} from 'react';
import {BookOpen,ChevronRight,Check,Download,Pause,Play,RotateCcw,Volume2} from 'lucide-react';
import {InvestigationLab,InvestigationReview} from '@/components/texas/investigation-lab';
import {TrialTool} from '@/components/texas/investigation-figure';
import {IndependentTask} from '@/components/texas/independent-task';
import {DistributionGraphs} from '@/components/texas/distribution-graphs';
import {TriangularPyramidNet} from '@/components/texas/triangular-pyramid-net';

import './classroom.css';

const catalog=JSON.parse(document.getElementById('catalog').textContent);
const {topics,tracks}=catalog;
const [initialId,initialCode,initialLanguage]=location.hash.slice(1).split('/');
const firstTopic=topics.find(t=>t.id===initialId)??topics[0];
const firstStep=firstTopic.steps.find(s=>s.codes.includes(initialCode))??firstTopic.steps[0];
const titleOf=(step,i)=>step.short[i];
const path=(topic,step,lang)=>'#'+[topic.id,step.codes[0],lang].join('/');

function Reading({clip,locale,onCue,children}){
  const es=locale==='es';
  const [playing,setPlaying]=useState(false),[error,setError]=useState(false);
  const audio=useRef(null);
  const entry=tracks[clip[es?1:0]];
  function listen(){
    const el=audio.current;
    if(!el.paused){el.pause();return;}
    if(el.error)el.load();
    setError(false);
    el.play().catch(e=>{if(e.name!=='AbortError')setError(true);});
  }
  return <span className="listen">
    <audio ref={audio} preload="none" src={(TEACHER?'Students/':'')+'audio/'+entry.name}
      onTimeUpdate={event=>{
        if(onCue)onCue(Math.max(0,entry.starts.findLastIndex(s=>s<=event.currentTarget.currentTime)));
      }}
      onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
      onEnded={()=>setPlaying(false)} onError={()=>setError(true)}/>
    <button type="button" className="audio" data-read={entry.name} aria-pressed={playing} onClick={listen}>
      {playing?<Pause size={17}/>:<Volume2 size={17}/>}
      {playing?(es?'Pausar':'Pause'):children}
    </button>
    {error&&<span role="alert">{es?'Extrae toda la carpeta para usar el audio.':'Extract the entire folder to use audio.'}</span>}
  </span>;
}

function Vocabulary({step,i}){
  return <details className="vocab">
    <summary>{i?'Vocabulario bilingüe':'Bilingual vocabulary'}</summary>
    <dl>{step.terms.map(([words,defs])=><div key={words[0]}>
      {[i,1-i].map(l=><div key={l} lang={l?'es':'en'}><dt>{words[l]}</dt><dd>{defs[l]}</dd></div>)}
    </div>)}</dl>
  </details>;
}
function Teacher({topic,step,i,lang}) {
  const t=(en,es)=>i?es:en;
  const task=step.retest;
  return <>
    <div className="tools">
      <a className="primary" href={'Students/Practice.html'+path(topic,step,lang)} target="_blank" rel="noopener">
        <Play size={17}/>{t('Open student practice','Abrir práctica estudiantil')}
      </a>
      <a className="outline" href={'HELP-Math-Texas-Expansion-Teacher-'+lang.toUpperCase()+'.pdf#page='+step.sheet}>
        <Download size={16}/>{t('Teacher guide','Guía docente')} · {step.sheet}
      </a>
      <a className="outline" href={'Students/HELP-Math-Texas-Expansion-Student-'+lang.toUpperCase()+'.pdf#page='+step.sheet}>
        <Download size={16}/>{t('Worksheet','Hoja de trabajo')} · {step.sheet}
      </a>
      <button type="button" className="outline" onClick={()=>window.print()}>{t('Print this step','Imprimir este paso')}</button>
    </div>
    <section className="paper">
      <h2>{t('Model the idea','Presenta el modelo')}</h2>
      <p>{step.model[i]}</p>
      <div className="script">
        <Reading key={lang+'lab'} clip={step.clip} locale={lang}>{t('Listen to all three prompts','Escuchar las tres indicaciones')}</Reading>
        <ol>{step.cues.map((p,k)=><li key={k}>{p[i]}</li>)}</ol>
      </div>
      <InvestigationReview step={step} locale={lang}/>
      <Vocabulary step={step} i={i}/>
    </section>
    <section className="paper">
      <h2>{t('Practice and check','Practica y comprueba')}</h2>
      {step.questions.map((q,k)=><div key={q.id} className="reviewQuestion">
        {k===2&&<p className="stem">{step.prompt[i]}</p>}
        <div className="numbered"><b>{k+1}</b><strong>{q.prompt[i]}</strong>
          <Reading key={lang+q.id} clip={q.clip} locale={lang}>{t('Listen','Escuchar')}</Reading></div>
        {q.id==='tx-7-net-surface-area-warmup-v1-2'&&<TriangularPyramidNet locale={lang}/>}
        <p className="correct"><Check size={18}/>{'ABC'[q.answer]} · {q.choices[q.answer][i]}</p>
        <p>{q.why[i]}</p><p className="small">{t('Hint','Pista')} · {q.hint[i]}</p>
      </div>)}
    </section>
    <section className="paper">
      <h2>{t('Independent transfer','Aplicación independiente')}</h2>
      <Reading key={lang+'test'} clip={task.clip} locale={lang}>{t('Read the problem','Escuchar el problema')}</Reading>
      <p>{task.prompt[i]}</p>
      {step.codes[0]==='6.13A'&&<DistributionGraphs locale={lang} variant="retest"/>}
      <div className="key">{task.fields.map((f,j)=><div key={j}>{f.label[i]} <strong>{f.answer}</strong></div>)}</div>
      <p>{task.why[i]}</p>
      <aside><strong>{t('What to listen for','Qué observar')}</strong><p>{task.rubric[i]}</p></aside>
      <p className="small">{t('Prior skills','Conocimientos previos')} · {step.prerequisites.join(', ')||t('None required','No se requiere ninguno')}</p>
      <p className="small">{t('Process skills','Procesos matemáticos')} · {step.process.join(', ')}</p>
    </section>
  </>;
}

function Question({q,step,i,selected,hint,tryIt,showHint}){
  const answered=selected.at(-1)===q.answer;
  const code=step.codes[0];
  return <div className="question">
    {q.kind==='check'&&<p className="stem">{step.prompt[i]}</p>}
    {q.kind==='check'&&(code==='7.6B'||code==='8.11C')&&<TrialTool code={code} locale={i?'es':'en'}/>}
    <fieldset>
      <legend>{q.prompt[i]}</legend>
      {q.id==='tx-7-net-surface-area-warmup-v1-2'&&<TriangularPyramidNet locale={i?'es':'en'}/>}
      {q.choices.map((c,j)=>{
        const tried=selected.includes(j);
        return <button key={j} className="option" type="button" disabled={answered||tried}
          data-choice={j} data-state={tried?(q.answer===j?'right':'wrong'):'ready'} onClick={()=>tryIt(j)}>
          <b>{'ABC'[j]}</b>{c[i]} {tried?(q.answer===j?'✓':'×'):''}</button>;
      })}
    </fieldset>
    {!answered&&!hint&&!selected.length&&<button type="button" className="outline" onClick={showHint}>{i?'Pista':'Hint'}</button>}
    <div role="status">{answered?<p className="solution">{q.why[i]}</p>:hint||selected.length>0?<p className="help">{q.hint[i]}</p>:null}</div>
  </div>;
}

function Practice({step,i,lang,work,save,next,heading}){
  const [beat,setBeat]=useState(0);
  const t=(en,es)=>i?es:en;
  const part=work.part??0;
  const q=step.questions[part-1], task=step.retest;
  const answers=work.answers??{},selected=answers[part]??[];
  const answered=q?selected.at(-1)===q.answer:part===0?Boolean(work.model):Boolean(work.response);
  const current=part===0?step:q??task;
  return <>
    <div className="pills" aria-label={t('Activity progress','Progreso de la actividad')}>{[0,1,2,3,4,5].map(k=>
      <b key={k} data-step={k<part||k===part&&answered?'done':k===part?'active':'future'}/>)}</div>
    <section className="paper classroom" data-activity-part={part}>
      <div className="line">
        <h2>{part+1} / 6 · {part===0?t('Explore','Explora'):part<3?t('Warm-up','Práctica inicial'):part<5?t('Check','Comprobación'):t('Try it on your own','Hazlo sin ayuda')}</h2>
        <Reading key={lang+current.id} clip={current.clip} locale={lang} onCue={part===0?setBeat:undefined}>
          {t('Listen','Escuchar')}
        </Reading>
      </div>
      {!part?<><div className="prompts">{step.cues.map((line,k)=>
        <p key={k} aria-current={k===beat?'step':undefined}><b>{k+1}</b>{line[i]}</p>)}</div>
        <article className="boardOnly" data-narration-cue={beat}><InvestigationLab step={step} locale={lang} beat={2} saved={work.model} onExplore={model=>save({model})}/></article>
      </>:q?<Question key={part} q={q} step={step} i={i} selected={selected} hint={work.hints?.includes(part)}
        tryIt={choice=>save({answers:{...answers,[part]:[...selected,choice]}})}
        showHint={()=>save({hints:[...(work.hints??[]),part]})}/>:
        <IndependentTask step={step} locale={lang} draft={work.draft} response={work.response}
          onDraft={draft=>save({draft})} onSubmit={response=>save({response})}/>}
      <div className="continue">
        {part===5?<a className="outline" href={'HELP-Math-Texas-Expansion-Student-'+lang.toUpperCase()+'.pdf#page='+step.sheet}>
          <Download size={16}/>{t('Worksheet','Hoja de trabajo')} · {step.sheet}</a>:<span/>}
        {part<5?<button type="button" className="primary" data-move disabled={!answered}
          onClick={()=>{save({part:part+1});heading.current?.focus();}}>{t('Continue','Continuar')} <ChevronRight size={18}/></button>:
          answered&&next&&<button className="primary" type="button" data-next-step onClick={next}>{t('Next activity','Siguiente actividad')}<ChevronRight size={18}/></button>}
      </div>
      {part===5&&answered&&<p className="solution">{t('Activity complete. Share your reasoning with your teacher.','Actividad terminada. Explica tu razonamiento al docente.')}</p>}
    </section>
    <Vocabulary step={step} i={i}/>
    <p className="small">{t('Practice stays in this open page. Closing or reloading clears it. Nothing is submitted to a school.','La práctica se conserva mientras la página siga abierta. Se borra al cerrarla o recargarla. No se envía nada a la escuela.')}</p>
  </>;
}

function App(){
  const [topic,chooseTopic]=useState(firstTopic), [step,chooseStep]=useState(firstStep);
  const [lang,language]=useState(initialLanguage==='es'?'es':'en');
  const [records,record]=useState({}),[round,changeRound]=useState(0);
  const [zh,toggleZh]=useState(false);
  const i=lang==='es'?1:0, t=(en,es)=>i?es:en;
  const heading=useRef(null), unit=step.unit;
  const lastStep=useRef(step.id);
  // Move focus as the new activity is mounted. A delayed animation-frame
  // callback can take focus back from a slider the learner has just selected.
  useLayoutEffect(()=>{
    if(lastStep.current===step.id)return;
    lastStep.current=step.id;
    heading.current?.focus({preventScroll:true});
    window.scrollTo(0,0);
  },[step.id]);
  const work=records[step.id]??{};
  const save=diff=>record(old=>({...old,[step.id]:{...old[step.id],...diff}}));
  const pos=topic.steps.indexOf(step);
  const navigate=(p,s=p.steps[0])=>{
    chooseTopic(p);chooseStep(s);
    location.replace(path(p,s,lang));
  };
  const next=topic.steps[pos+1]?()=>navigate(topic,topic.steps[pos+1]):
    topics[topics.indexOf(topic)+1]?()=>navigate(topics[topics.indexOf(topic)+1]):null;
  const switchLanguage=l=>{
    document.documentElement.lang=l;language(l);location.replace(path(topic,step,l));
    document.title=(l==='es'?'Matemáticas de Texas':'Texas math')+' · HELP Math';
  };
  return <>
    <header className="mast"><div>
      <div className="brand"><BookOpen size={25}/><strong>HELP <span>Math</span></strong><i/>
        <b>{TEACHER?t('Teacher guide','Guía docente'):t('Practice','Práctica')}</b></div>
      <div className="switch">
        {TEACHER&&<button className="zh" lang="zh-Hans" type="button" aria-pressed={zh} onClick={()=>toggleZh(!zh)}>中文目录</button>}
        {['en','es'].map(l=><button key={l} type="button" data-lang={l} lang={l} aria-pressed={lang===l} onClick={()=>switchLanguage(l)}>{l==='es'?'Español':'English'}</button>)}
      </div>
    </div></header>
    <div className="layout">
      <nav className="rail" aria-label={t('Choose an activity','Elige una actividad')}>
        <div className="eyebrow">Texas TEKS</div>
        <h2>{zh?'单元目录':t('Choose a unit','Elige una unidad')}</h2>
        <div className="grades" role="group" aria-label={t('Grade','Grado')}>
          {[3,4,5,6,7,8].map(g=><button type="button" key={g} data-grade={g} aria-label={(zh?'年级':t('Grade ','Grado '))+g} aria-pressed={step.grade===g} onClick={()=>navigate(topics.find(p=>p.steps[0].grade===g))}>{g}</button>)}
        </div>
        <label htmlFor="units">{zh?'年级内单元':t('Grade ','Grado ')+step.grade}</label>
        <select id="units" value={topic.id} onChange={e=>navigate(topics.find(p=>p.id===e.target.value))}>
          {topics.filter(s=>s.steps[0].grade===step.grade).map(p=><option key={p.id} value={p.id}>{p.steps[0].unit} · {zh?p.zh:p.short[i]}</option>)}
        </select>
        <select className="chooseStep" id="activity" aria-label={t('Choose an activity','Elige una actividad')}
          value={step.id} onChange={e=>navigate(topic,topic.steps.find(s=>s.id===e.target.value))}>
          {topic.steps.map((s,n)=><option key={s.id} value={s.id}>{records[s.id]?.response?'✓':n+1} · {s.codes[0]} · {titleOf(s,i)}</option>)}
        </select>
        <div className="stepList">
          {topic.steps.map((s,n)=><button key={s.id} type="button" data-code={s.codes[0]} aria-current={step===s?'step':undefined} onClick={()=>navigate(topic,s)}>
            <b>{records[s.id]?.response?'✓':n+1}</b><span>{titleOf(s,i)}<small>{s.codes[0]}</small></span></button>)}
        </div>
        <p className="small">{zh?'新增单元 · '+topics.length+' 个单元，183 步':t('Extension · 40 units · 183 activities','Ampliación · 40 unidades · 183 actividades')}</p>
      </nav>
      <main>
        <div className="eyebrow">{unit} · {zh?topic.zh:topic.title[i]}</div>
        <h1 ref={heading} tabIndex={-1} data-current={step.codes[0]}>{step.title[i]}</h1>
        <div className="line intro"><span>TEKS {step.codes[0]} · {t('Step','Paso')} {pos+1} / {topic.steps.length}</span>
          {!TEACHER&&work.response&&<button type="button" className="link" onClick={()=>{record({...records,[step.id]:{}});changeRound(round+1);}}>
            <RotateCcw size={16}/>{t('Practice again','Volver a practicar')}</button>}</div>
        {TEACHER?<Teacher key={step.id} step={step} topic={topic} i={i} lang={lang}/>:
          <Practice key={step.id+round} i={i} step={step} lang={lang} work={work} save={save} next={next} heading={heading}/>}
      </main>
    </div>
  </>;
}
document.title=(initialLanguage==='es'?'Matemáticas de Texas':'Texas math')+' · HELP Math';
document.documentElement.lang=initialLanguage==='es'?'es':'en';
document.addEventListener('play',event=>{for(const audio of document.querySelectorAll('audio'))if(audio!==event.target)audio.pause();},true);
createRoot(document.getElementById('app')).render(<App/>);
