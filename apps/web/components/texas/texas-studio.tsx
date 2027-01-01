'use client';

import {
  ArrowRight, Blocks, ChartNoAxesCombined, ChartPie, ChartBar, Clock3, ChartScatter, TableProperties, Check, ChevronDown, ClipboardCheck,
  Calculator, Coins, Divide, Pentagon, Sigma, TriangleRight, Grid3X3, Globe2, ListOrdered, Orbit, Ruler, Search, Send, Star,
} from 'lucide-react';
import {useState} from 'react';
import {GradeFilter,orderedPaths,unitLabel,useUnitList} from './unit-picker';
import {Link} from '@/i18n/navigation';
import {
  adjacentTopic, galaxyHref, isDecimalField, nextStepIndex, optionalReviews, pilotStats, retestMatches, stepDone, teacherHref,
  type Judgment, type PilotData, type PilotProgress, type PilotStep, type PilotTopic,
} from '@/lib/texas-pilot';
import css from './texas-studio.module.css';
import {InvestigationReview} from './investigation-lab';
import {DistributionGraphs} from './distribution-graphs';
import {ConstructionSketch} from './angles-lab';
import {PatternRetest,PatternSketch} from './patterns-lab';
import {DecimalRetest,DecimalSketch} from './decimals-lab';
import {TimeDataSketch} from './time-data-lab';
import {TimeDataRetest} from './time-data-retest';
import {FractionSketch} from './fractions-lab';
import {FractionRetest} from './fraction-retest';
import {remainderReasons} from './products-lab';
import {GardenTransfer} from './garden-transfer';
import {QuadrilateralSketch} from './measurement-lab';
import {QuestionFigure} from './question-figure';
import {AnswerRecords, LearnerChooser} from './learner-work';
import {MasterySample} from './mastery-sample';
import {isAdaptive, needsHelp, pathHold, pathLimit, type PathHold} from '@/lib/adaptive-path';
import {estimateSkill} from '@/lib/skill-mastery';

type Props = {topic: PilotTopic; locale: 'en'|'es'; progress: PilotProgress};
type StepProps = Omit<Props, 'topic'> & {step: PilotStep; adaptive: boolean; onJudge: (step: string, decision: Judgment) => void};
const artwork: Record<string, typeof Ruler> = {
  geometry: Ruler, data: ChartNoAxesCombined, finance: Coins, place3: Blocks, place4: ListOrdered, sums3: Calculator, groups3: Grid3X3,
  divide3: Divide, measure3: Pentagon, products4: Sigma, angles4: TriangleRight, fractions3: ChartPie, time3: Clock3, charts3: ChartBar, decimals4: ChartScatter, patterns4: TableProperties,
};
const grades = (t: PilotTopic) => [...new Set(t.steps.map(s=>s.grade))].join('–');

const judgments = {
  advance: ['Move ahead', 'Avanzar'],
  explain: ['Ask for an explanation', 'Pedir una explicación'],
  reteach: ['Reteach', 'Volver a enseñar'],
};

// Use the same thousands separators as the English and Spanish prompts.
const displayNumber = (n: number) => Number.isInteger(n) ? n.toLocaleString('en-US') : String(n);

function matchesPath(path: PilotTopic, query: string) {
  const term = query.trim().toLowerCase();
  if (!term) return true;
  const grade = term.match(/^(?:(?:grade|grado|g)\s*)?(\d)$/);
  if (grade) return path.steps.some(s => s.grade === Number(grade[1]));
  const code = term.replace(/^(?:teks|unit|unidad)\s*/, '');
  return path.title.some(text => text.toLowerCase().includes(term)) || path.steps.some(s =>
    s.unit.startsWith(code) || s.codes.some(c => c.toLowerCase().startsWith(code)) ||
    [...s.unitTitle, ...s.lessonTitle, ...s.title].some(text => text.toLowerCase().includes(term)));
}

export function TexasEntry({topic,locale,progress,role}: Props & {role:'student'|'teacher'}) {
  const es = locale === 'es';
  const teacher = role === 'teacher';
  const assigned = progress.assigned === topic.id;
  const n = nextStepIndex(topic,progress);
  const held = pathHold(topic,progress);
  const next = topic.steps[pathLimit(topic,progress)];
  const due = topic.steps.filter(s=>progress.work[s.id]?.guidedRevision).length;
  const name = topic.title[es?1:0];
  const Icon = teacher ? ClipboardCheck : Orbit;
  return <section className={css.entry} data-texas-entry={role}>
    <div className={css.entryIcon}><Icon aria-hidden="true" size={32}/></div>
    <div className={css.entryCopy}>
      <strong>{teacher ? (es?'Planificación Texas TEKS':'Texas TEKS planning')
        : (es?'Galaxia del conocimiento':'Knowledge Galaxy')}</strong>
      <p>{assigned ? <>
        {name} · {n}/{topic.steps.length} {es?'pasos terminados':'steps complete'}
        {held && ' · '+(es?'Repasa primero':'Review first')}
        {next ? ' · '+next.lessonTitle[es?1:0]+' · TEKS '+next.codes.join(' / ') : !due && ' · '+(es?'¡Lección terminada!':'Lesson complete!')}
        {due>0 && <> · {es?'Comprobaciones pendientes':'Checks due'} {due}</>}
      </> : (es?'Explora el valor de posición, las operaciones, las fracciones, la geometría, las mediciones, los datos y las finanzas.':'Explore place value, arithmetic, fractions, geometry, measurement, data and financial math.')}</p>
    </div>
    <Link className={css.outline} href={teacher?teacherHref(topic.id):galaxyHref(topic.id)}>
      {teacher ? (es?'Ver todas las rutas':'View all paths') : (es?'Abrir la galaxia':'Open Galaxy')}
      <ArrowRight aria-hidden="true" size={18} />
    </Link>
  </section>;
}

function RetestReview({step,locale,progress,onJudge,adaptive}: StepProps) {
  const retest = step.retest;
  if (!retest) return null;
  const i = locale === 'es' ? 1 : 0;
  const t = (en:string, es:string) => i ? es : en;
  const work = progress.work[step.id];
  const response = work?.retest;
  const estimating = step.codes[0] === '4.4G';
  const match = response && retestMatches(step, response);
  const several = Boolean(retest.alternatives?.length);
  return <section className={css.retest} data-teacher-retest={step.codes[0]}>
    <h4>{t('Independent check', 'Comprobación independiente')}</h4>
    <p>{retest.prompt[i]}</p>
    {step.codes[0]==='6.13A'&&<DistributionGraphs locale={locale} variant="retest"/>}
    {response&&step.unit==='3-05'&&<FractionRetest step={step} locale={locale} values={response}/>}
    {step.unit==='4-04'&&<PatternRetest code={step.codes[0]} locale={locale} values={response??[]}/>}
    {step.unit==='4-02'&&<DecimalRetest code={step.codes[0]} locale={locale} values={response??[]}/>}
    {(step.unit==='3-07'||step.unit==='3-08')&&<TimeDataRetest code={step.codes[0]} locale={locale} values={response??[]}/>}
    <table data-retest-response={response?.join(',')} aria-label={t('Check responses', 'Respuestas de la comprobación')}>
      <thead><tr>
        <th scope="col">{t('Field', 'Campo')}</th>
        <th scope="col">{t('Student', 'Estudiante')}</th>
        <th scope="col">{estimating || several ? t('Example', 'Ejemplo') : t('Key', 'Clave')}</th>
      </tr></thead>
      <tbody>{retest.fields.map((field,j) => <tr key={j}>
        <th scope="row">{field.label[i]}</th>
        <td data-learner-value={response?.[j]}>{response ? (isDecimalField(step,j)?response[j].toFixed(2):displayNumber(response[j])) : '—'}</td>
        <td>{isDecimalField(step,j)?field.answer.toFixed(2):displayNumber(field.answer)}</td>
      </tr>)}</tbody>
    </table>
    {response ? <p data-retest-match={match}>{estimating
      ? t('Other estimates may work. Ask how the student chose compatible numbers.',
          'Puede haber otras estimaciones válidas. Pregunta cómo eligió los números compatibles.')
      : match && several ? t('These areas match a valid split. Check the student’s drawing.',
          'Las áreas corresponden a una división válida. Revisa el dibujo del estudiante.')
      : match ? t('The numbers match the key.', 'Los números coinciden con la clave.')
        : t('Review the numbers that differ from the key.', 'Revisa los números que difieren de la clave.')}</p>
      : <p>{t('No response yet.', 'Aún no hay respuesta.')}</p>}
    <p>{retest.why[i]}</p>
    <p data-retest-rubric><b>{t('What to look for', 'Qué observar')}</b> · {retest.rubric[i]}</p>
    {response && <>
      <p role="status" className={css.decision} data-teacher-judgment={work.judgment ?? 'pending'}>
        {work.judgment ? <>{t('Next step', 'Siguiente paso')} · {judgments[work.judgment][i]}</>
          : t('Review the student’s reasoning before choosing the next step.',
              'Revisa el razonamiento del estudiante antes de elegir el siguiente paso.')}
      </p>
      <div className={css.judgeButtons} role="group" aria-label={t('Choose the next step', 'Elige el siguiente paso')}>
        {(['advance', 'explain', 'reteach'] as const).map(decision =>
          <button key={decision} type="button" data-judge={decision} aria-pressed={work.judgment === decision}
            onClick={() => onJudge(step.id, decision)}>
            {work.judgment === decision && <Check size={16} aria-hidden="true"/>}{judgments[decision][i]}
          </button>)}
      </div>
      {adaptive && <p data-path-rules>{t(
        'Move ahead opens the next step. Reteach asks for a review and new questions, then keeps the next step closed until you choose again. With Ask for an explanation or no choice, the mastery estimate decides.',
        'Avanzar abre el paso siguiente. Volver a enseñar pide un repaso y preguntas nuevas, y mantiene cerrado el paso siguiente hasta que elijas de nuevo. Con Pedir una explicación o sin elección, decide la estimación de dominio.')}</p>}
    </>}
  </section>;
}

function StepRow({step,locale,progress,number,onJudge,adaptive,hold,help}: StepProps & {number:number; hold:PathHold|null; help:boolean}) {
  const es=locale==='es';
  const i=es?1:0;
  const done=stepDone(step,progress);
  const score=pilotStats([step],progress);
  const work=progress.work[step.id];
  const estimate=adaptive&&work?estimateSkill(step,work):null;
  const independentFirst=step.questions.filter((q,j)=>work?.answers[j]?.length===1 &&
    work.answers[j][0]===q.answer && !work.hints.includes(j)).length;
  return <details className={css.step} data-teacher-step={step.codes[0]} data-complete={done}>
    <summary>
      <span className={css.stepNum}>{done?<Check aria-label={es?'Completo':'Complete'} size={17}/>:number}</span>
      <div><h3>{step.lessonTitle[i]}</h3><b>TEKS {step.codes.join(' / ')}</b></div>
      <span className={css.score}>{work?`${score.solved}/${score.total}`:(es?'Sin empezar':'Not started')}
        {hold && <small data-teacher-hold={hold.by} data-hold-stage={hold.stage}>{hold.stage==='wait' ? (es?'Repaso terminado · elige el paso siguiente':'Review finished · choose the next step')
          : hold.stage==='check' ? (es?'Responde preguntas nuevas':'Answering new questions')
          : hold.by==='mastery' ? (es?'Repaso antes de avanzar':'Review before moving on')
          : (es?'Camino detenido para reenseñar':'Path held for reteaching')}</small>}
        {help && <small data-teacher-help>{es?'Necesita ayuda · sin preguntas nuevas':'Needs your help · no new questions left'}</small>}
        {work?.retest && <small>{work.judgment ? judgments[work.judgment][i] : (es?'Por revisar':'Needs review')}</small>}
        {step.retest && !work?.retest && score.solved === score.total &&
          <small>{es?'Falta la comprobación independiente':'Independent check due'}</small>}
      </span>
      <ChevronDown aria-hidden="true" size={17}/>
    </summary>
    <div className={css.detail}>
      <div>
        {estimate && <p data-step-estimate={estimate.status}><b>{es?'Estimación de dominio':'Mastery estimate'}</b> · {estimate.status==='not-enough'
          ? (es?'Aún no hay datos suficientes':'Not enough evidence yet') : Math.floor(estimate.probability*100)+'%'}
          {' · '}{es?`${estimate.correct} de ${estimate.evidence} correctas`:`${estimate.correct} of ${estimate.evidence} correct`}
          {work?.reviewedAt!==undefined && ' · '+(es?'Ejemplo repasado':'Example reviewed')}</p>}
        {Boolean(work?.fresh?.length) && <div data-teacher-fresh={work!.fresh!.length} style={{marginBlock:16}}>
          <h4>{es?'Preguntas nuevas':'New questions'}</h4>
          <ol>{work!.fresh!.map((value,n)=>{
            const item=step.fresh![n];
            const text=(answer:number)=>item.choices?item.choices[answer][i]:answer.toLocaleString('en-US');
            return <li key={item.id} data-fresh-correct={value===item.answer}>{item.prompt[i]} <b>{text(value)}</b>{' · '}
              {value===item.answer?(es?'Correcta':'Correct'):(es?'Respuesta correcta: ':'Correct answer: ')+text(item.answer)}</li>;
          })}</ol>
        </div>}
        <h4>{es?'Plan de enseñanza':'Teaching plan'}</h4>
        <p>{step.title[i]}</p>
        {step.prerequisites.length>0 && <p>{es?'Conocimientos previos':'Builds on'} · {step.prerequisites.join(', ')}</p>}
        {optionalReviews(step) && <p>{es?'Repaso opcional':'Optional review'} · {optionalReviews(step)?.join(', ')}</p>}
        {work?.support?.length ? <p data-reviewed-priors={work.support.join(',')}>
          {es?'Repaso completado':'Review completed'} · {work.support.join(', ')}
        </p> : null}
        {step.retest && <ul className={css.cues}>{step.cues.map((cue,k)=><li key={k}>{cue[i]}</li>)}</ul>}
        {step.model && <p>{step.model[i]}</p>}
        {step.board&&<InvestigationReview step={step} locale={locale} work={work?.investigation}/>}
        {step.codes[0]==='4.5D' && <GardenTransfer locale={locale} response={work?.garden}/>}
        {work?.drawing && (step.unit==='4-02'||step.unit==='4-04' ? <>
          <h4>{es?'Modelo y razonamiento del estudiante':'Student model and reasoning'}</h4>
          {step.unit==='4-04'?<PatternSketch code={step.codes[0]} locale={locale} drawing={work.drawing}/>:
            <DecimalSketch code={step.codes[0]} locale={locale} drawing={work.drawing}/>}
        </> : step.unit==='3-07'||step.unit==='3-08' ? <>
          <h4>{es?'Modelo y decisiones del estudiante':'Student model and choices'}</h4>
          <TimeDataSketch code={step.codes[0]} drawing={work.drawing} locale={locale}/>
        </> : step.unit==='3-05' ? <>
          <h4>{es?'Modelo de fracciones del estudiante':'Student fraction model'}</h4>
          <FractionSketch code={step.codes[0]} drawing={work.drawing} locale={locale}/>
        </> : <>
          <h4>{es?'Construcción del estudiante':'Student construction'}</h4>
          <ConstructionSketch code={step.codes[0]} drawing={work.drawing} locale={locale}/>
        </>)}
        {work?.firstReason!==undefined && <div className={css.retest} data-first-reason={work.firstReason}>
          <h4>{es?'Interpretación del residuo':'Reasoning about the remainder'}</h4>
          <p>{es?'Primera explicación':'First explanation'} · {remainderReasons[work.firstReason][i]}</p>
          <p data-final-reason="1">{es?'Explicación al terminar':'Final explanation'} · {remainderReasons[1][i]}</p>
        </div>}
        {work?.pegs && step.codes[0]==='3.6B' && <>
          <h4>{es?'Dibujo del estudiante en el ejemplo':'Student drawing from the model'}</h4>
          <QuadrilateralSketch pegs={work.pegs} locale={locale}/>
        </>}
        {step.pages.map(p=><p key={p.id} data-source-page={p.id}><b>{p.label}</b>
          {' · '}{p.fit==='support'?(es?'Apoyo previo':'Prerequisite'):(es?'Tarea relacionada':'Related task')}
          {' · '}{p.guide[i]}</p>)}
        <p>{es?'Procesos':'Process skills'} · {step.process.join(', ')}</p>
        <RetestReview step={step} locale={locale} progress={progress} onJudge={onJudge} adaptive={adaptive} />
      </div>
      <div>
        <h4>{es?'Comprobación y resultados':'Check and results'}</h4>
        <p>{step.prompt[i]}</p>
        {Boolean(work?.dots?.length) && <QuestionFigure locale={locale} code={step.codes[0]!}
          id={step.questions.find(q=>q.kind==='check')!.id} dots={work?.dots}/>}
        <p>{es?'A la primera':'First try'} {score.firstTry}/{score.total}
          {step.retest && <span data-first-unassisted={independentFirst}> · {es?'A la primera sin pista':'First try without a hint'} {independentFirst}</span>}
          {' · '}{es?'Tras corregir':'After retry'} {score.retried}
           {' · '}{es?'Con pista':'Hints used'} {score.hinted}</p>
        <ol>{step.questions.map((q,j)=><li key={q.id} data-teacher-question={q.id}>
          {q.kind==='warmup' && <b>{es?'Actividad inicial de Texas':'Texas warm-up'} · </b>}
          {q.kind==='practice' && <b>{es?'Adaptación':'Adapted'} · {q.source}
            {q.fit==='support' && (es?' · Apoyo previo':' · Prerequisite')} </b>}
          {q.prompt[i]}
          {q.id==='tx-7-net-surface-area-warmup-v1-2'&&<QuestionFigure locale={locale} code={step.codes[0]} id={q.id}/>}
          <strong>{es?'Respuesta correcta':'Answer key'} · {String.fromCharCode(65+q.answer)} · {q.choices[q.answer]![i]}</strong>
          {work?.answers[j]?.length ? <small data-learner-answers={work.answers[j]!.map(n=>String.fromCharCode(65+n)).join('')}>
            {es?'Intentos':'Attempts'} {work.answers[j]!.length} · {work.answers[j]!.map(n=>String.fromCharCode(65+n)+' ('+q.choices[n]![i]+')').join(' → ')}
          </small>:null}
          {work?.hints.includes(j) && <small data-learner-hint data-hint-at={work.hintAt?.[j] ?? 'unknown'}>
            {work.hintAt?.[j] === undefined ? (es?'Pidió una pista':'Hint requested')
              : work.hintAt[j] === 0 ? (es?'Pista antes del primer intento':'Hint before the first try')
              : (es?'Pista después del intento ':'Hint after attempt ')+work.hintAt[j]}
          </small>}
        </li>)}</ol>
      </div>
    </div>
  </details>;
}

export function TexasStudio({pilot,topic,locale,progress,temporary,learner,onLearner,onAssign,onJudge}: Props & {
  learner:string; onLearner?:(id:string)=>void;
  pilot:PilotData; temporary:boolean; onAssign:(id:string|null)=>void; onJudge:StepProps['onJudge'];
}) {
  const es=locale==='es',i=es?1:0;
  const [query, setQuery] = useState('');
  const paths = orderedPaths(pilot.topics.filter(t => matchesPath(t, query)));
  const unitList=useUnitList(topic.id);
  const chosen=progress.assigned===topic.id;
  const neighbors=([adjacentTopic(pilot,topic,-1),adjacentTopic(pilot,topic)]).filter((p):p is PilotTopic=>Boolean(p));
  const score=pilotStats(topic.steps,progress);
  const hold=pathHold(topic,progress);
  const assigned=pilot.topics.find(p=>p.id===progress.assigned);
  const groups=[...new Set(topic.steps.map(s=>s.unit))];
  const checks = topic.steps.filter(s => s.retest);
  const submitted = checks.filter(s => progress.work[s.id]?.retest);
  const reviewed = submitted.filter(s => progress.work[s.id]?.judgment);
  return <section data-workspace-screen="texas" data-texas-studio className={css.studio}>
    <div className={css.heading}>
      <div>
        <div className={css.kicker}><Star size={16} aria-hidden="true" fill="currentColor"/>
          {es?'Estudio docente':'Teacher Studio'} &nbsp; / &nbsp; Texas TEKS</div>
        <h1>{es?'Elige una ruta de aprendizaje':'Choose a learning path'}</h1>
      </div>
      <p><Globe2 size={17} aria-hidden="true"/>{temporary ?
        (es?'Solo durante esta sesión':'Session only') :
        (es?'Piloto local en este navegador':'Local pilot on this browser')}</p>
    </div>
    {onLearner&&<LearnerChooser learner={learner} onChoose={onLearner} locale={locale}/>}
    <div className={css.filters}>
      <label className={css.filter}>
        <Search size={19} aria-hidden="true"/>
        <span>{es?'Filtrar por lección, TEKS, unidad o grado':'Filter by lesson, TEKS, unit or grade'}</span>
        <input type="search" value={query} data-teacher-filter placeholder="4.2A · 4-01 · G4"
          onChange={event => setQuery(event.target.value)}/>
      </label>
      <span data-filter-count={paths.length} role="status">
        {paths.length} {es?'de':'of'} {pilot.topics.length} {es?'rutas':'paths'}
      </span>
    </div>
    <GradeFilter locale={locale} query={query} onChange={setQuery}/>
    {paths.length > 0 && <nav ref={unitList} aria-label={es?'Temas del piloto':'Pilot topics'} className={css.topics}>
      {paths.map(t=>{
        const CardIcon=artwork[t.id] ?? ClipboardCheck;
        const n=nextStepIndex(t,progress);
        const grade=grades(t);
        return <Link prefetch={false} className={css.topic} key={t.id} data-topic={t.id} data-teacher-topic={t.id}
          href={teacherHref(t.id)} aria-current={t.id===topic.id?'page':undefined}>
          <span className={css.icon}><CardIcon size={24} aria-hidden="true"/></span>
          <span><small>{grade.includes('–')?(es?'Grados':'Grades'):(es?'Grado':'Grade')} {grade} · {unitLabel(t)} · {n}/{t.steps.length} {es?'pasos':'steps'}</small>
            <strong>{t.title[i]}</strong></span>
          {t.id===assigned?.id && <Check className={css.assignedMark} size={17} aria-label={es?'Asignado':'Assigned'}/>}
        </Link>;
      })}
    </nav>}
    {!paths.some(t => t.id === topic.id) ? <p className={css.empty}>{paths.length
      ? (es?'Elige una ruta para ver sus pasos.':'Select a path to see its steps.')
      : (es?'No hay coincidencias. Prueba con 3.2B o borra el filtro.':'No matches. Try 3.2B or clear the filter.')}</p>
      : <div className={css.panel} data-active-texas-topic={topic.id}>
      <div className={css.actionRow}>
        <div>
          <h2>{unitLabel(topic)} · {topic.title[i]}</h2>
          <p role="status" data-assignment={progress.assigned??'none'}>
            {chosen ? (es?'Asignada. Los estudiantes la abren con Continuar.':'Assigned. Students open it with Continue.')
              : assigned ? (es?'Asignación actual':'Current assignment')+' · '+assigned.title[i]
              : (es?'Asigna esta ruta para que los estudiantes la abran con Continuar.':'Assign this path so students can open it with Continue.')}
          </p>
        </div>
        <div className={css.buttons}>
          {chosen ?
            <button className={css.secondary} type="button" data-unassign onClick={()=>onAssign(null)}>
              {es?'Quitar asignación':'Unassign'}
            </button> : <button type="button" className={css.primary} data-assign={topic.id} onClick={()=>onAssign(topic.id)}>
              <Send size={17} aria-hidden="true"/>{es?'Asignar a los estudiantes':'Assign to students'}
            </button>}
          <Link className={chosen?css.primary:css.outline} data-student-path href={galaxyHref(topic.id)}>
            <Orbit size={19} aria-hidden="true"/>{es?'Abrir la galaxia del estudiante':'Open student Galaxy'}
          </Link>
        </div>
      </div>
      {neighbors.length>0&&<nav className={css.unitBridge} aria-label={es?'Unidades cercanas':'Nearby units'}>
        {neighbors.map(path=><Link key={path.id} prefetch={false} className={css.outline} data-nearby-unit={path.id} href={teacherHref(path.id)}>
          {unitLabel(path)} · {path.short[i]}
        </Link>)}
      </nav>}
      {topic.id==='place4'&&<p className={css.unitBridge}>
        {es?'De los valores de posición a los décimos y centésimos.':'Connect place value to tenths and hundredths.'}
        <Link prefetch={false} className={css.outline} data-teacher-to-402 href={teacherHref('decimals4')}>
          {es?'Planificar 4-02':'Plan unit 4-02'} <ArrowRight aria-hidden="true" size={16}/>
        </Link>
      </p>}
      {topic.id==='decimals4'&&<p className={css.unitBridge}>
        {es?'Relaciona el valor de posición con las partes del mismo entero.':'Connect place value with equal parts of the same whole.'}
        <Link prefetch={false} className={css.outline} data-teacher-to-401 href={teacherHref('place4')}>
          {es?'4-01 · Valor de posición':'4-01 · Place value'}
        </Link>
        <Link prefetch={false} className={css.outline} data-teacher-to-305 href={teacherHref('fractions3')}>
          {es?'3-05 · Fracciones':'3-05 · Fractions'}
        </Link>
        <Link prefetch={false} className={css.outline} data-teacher-to-403 href={teacherHref('products4')}>
          {es?'Planificar 4-03':'Plan unit 4-03'} <ArrowRight aria-hidden="true" size={16}/>
        </Link>
      </p>}
      {(topic.id==='decimals4'||topic.id==='products4')&&<p className={css.unitBridge}>
        {es?'Usa las operaciones para representar problemas con una incógnita.':'Use the operations to model problems with an unknown.'}
        <Link prefetch={false} className={css.outline} data-teacher-to-404 href={teacherHref('patterns4')}>
          {es?'Planificar 4-04':'Plan unit 4-04'} <ArrowRight aria-hidden="true" size={16}/>
        </Link>
      </p>}
      {topic.id==='patterns4'&&<p className={css.unitBridge}>
        {es?'Repasa cómo relacionar las cantidades antes de escribir una ecuación o una regla.':
          'Review how quantities fit together before writing an equation or a rule.'}
        <Link prefetch={false} className={css.outline} data-teacher-to-402 href={teacherHref('decimals4')}>
          {es?'4-02 · Suma y resta':'4-02 · Add and subtract'}
        </Link>
        <Link prefetch={false} className={css.outline} data-teacher-to-403 href={teacherHref('products4')}>
          {es?'4-03 · Multiplicación y división':'4-03 · Multiply and divide'}
        </Link>
        <Link prefetch={false} className={css.outline} data-teacher-to-304 href={teacherHref('divide3')}>
          {es?'3-04 · Grupos iguales':'3-04 · Equal groups'}
        </Link>
        <Link prefetch={false} className={css.outline} data-teacher-to-303 href={teacherHref('groups3')}>
          {es?'3-03 · Tablas':'3-03 · Tables'}
        </Link>
      </p>}
      {topic.id==='time3'&&<p className={css.unitBridge}>
        {es?'Anota qué instrumento elige cada grupo. Después, organiza las respuestas por categoría.':
          'Record the tool each group chooses. Then organize the responses by category.'}
        <Link className={css.outline} data-teacher-to-308 href={teacherHref('charts3')}>
          {es?'Planificar 3-08':'Plan unit 3-08'} <ArrowRight aria-hidden="true" size={16}/>
        </Link>
      </p>}
      {topic.id==='charts3'&&<p className={css.unitBridge}>
        {es?'Usa las elecciones de instrumentos como datos de la clase.':'Use the class’s tool choices as a set of data.'}
        <Link className={css.outline} data-teacher-to-307 href={teacherHref('time3')}>
          {es?'3-07 · Instrumentos':'3-07 · Tools'}
        </Link>
      </p>}
      {(topic.id==='products4'||topic.id==='angles4') && <p className={css.unitBridge}>
        {topic.id==='products4'
          ? (es?'Conecta los productos parciales y la fórmula del área.':'Connect partial products with the area formula.')
          : (es?'Aplica las propiedades de un rectángulo a la cerca de un jardín.':'Apply the properties of a rectangle to a garden fence.')}
        <Link className={css.outline} data-teacher-to-407 href={teacherHref('geometry')}>
          {es?'Planificar 4-07':'Plan unit 4-07'} <ArrowRight size={16} aria-hidden="true"/>
        </Link>
      </p>}
      {topic.id==='geometry' && <p className={css.unitBridge}>
        {es?'Preparar el perímetro y el área':'Prepare for perimeter and area'}
        <Link className={css.outline} href={teacherHref('products4')}>{es?'4-03 · Modelo de área':'4-03 · Area model'}</Link>
        <Link className={css.outline} href={teacherHref('angles4')}>{es?'4-06 · Propiedades':'4-06 · Shape properties'}</Link>
      </p>}
      <div className={css.stats} data-teacher-stats={topic.id}>
        {[
          ['steps',es?'Pasos terminados':'Steps complete',`${score.steps}/${topic.steps.length}`],
          ['solved',es?'Respuestas correctas':'Solved',`${score.solved}/${score.total}`],
          ['first',es?'A la primera':'First try',score.firstTry],
          ['retry',es?'Tras corregir':'After retry',score.retried],
          ['hints',es?'Preguntas con pista':'Questions with hints',score.hinted],
        ].map(([key,text,value])=><div key={key}><small>{text}</small><b data-stat={key}>{value}</b></div>)}
      </div>
      {checks.length > 0 && <div className={css.retestStats} data-retest-stats={topic.id}>
        <strong>{es?'Comprobaciones independientes':'Independent checks'}</strong>
        <span>{es?'Entregadas':'Submitted'} <b data-retest-submitted>{submitted.length}/{checks.length}</b></span>
        <span>{es?'Por revisar':'Awaiting review'} <b data-retest-pending>{submitted.length-reviewed.length}</b></span>
        <span>{es?'Revisadas':'Reviewed'} <b data-retest-reviewed>{reviewed.length}</b></span>
      </div>}
      <AnswerRecords key={learner} learner={learner} topic={topic} locale={locale}/>
      <MasterySample pilot={pilot} topic={topic} locale={locale}/>
      {groups.map(uid=>{
        const group=topic.steps.filter(s=>s.unit===uid);
        return <section key={uid} className={css.group}>
          <div className={css.groupTitle}>
            <span>{es?'Grado':'Grade'} {group[0]!.grade} · {es?'Unidad':'Unit'} {uid}</span>
            <strong>{group[0]!.unitTitle[i]}</strong>
          </div>
          {group.map(step=><StepRow key={step.id} step={step} number={topic.steps.indexOf(step)+1}
            locale={locale} progress={progress} onJudge={onJudge} adaptive={isAdaptive(topic)}
            hold={hold?.index===topic.steps.indexOf(step)?hold:null} help={needsHelp(topic,step,progress)} />)}
        </section>;
      })}
      <p className={css.note}>{es
        ? 'Las actividades bilingües adaptan materiales compartidos. Revisa los dibujos y las explicaciones del estudiante por separado. Los resultados se guardan en este navegador.'
        : 'The bilingual activities adapt shared materials. Review the learner’s drawings and explanations separately. Results stay in this browser.'}</p>
    </div>}
  </section>;
}
