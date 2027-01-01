'use client';

import {
  ArrowRight, Blocks, BookOpen, ChartColumn, ChartPie, ChartBar, Clock3, ChartScatter, TableProperties, Check, ChevronRight, ClipboardCheck,
  Calculator, Coins, Divide, Pentagon, Sigma, TriangleRight, Grid3X3, ListOrdered, LockKeyhole, Orbit, Shapes, Star,
} from 'lucide-react';
import {useId, useRef, useState} from 'react';

import {GradeFilter,orderedPaths,unitLabel,useUnitList} from './unit-picker';
import {Link} from '@/i18n/navigation';
import {
  type PilotData, type PilotProgress, type PilotTopic,
  adjacentTopic, galaxyHref, lastPage, lessonHref, nextStepIndex, optionalReviews, pilotStats, reviewStep, stepDone, supportHref,
} from '@/lib/texas-pilot';
import {freshOpen, freshPage, needsHelp, pathHold, pathLimit} from '@/lib/adaptive-path';

import styles from './knowledge-galaxy.module.css';

type GalaxyProps = {
  pilot: PilotData;
  topic: PilotTopic;
  locale: 'en' | 'es';
  progress: PilotProgress;
  today?: boolean;
};

type Point = [number, number];
type State = 'earned' | 'current' | 'next' | 'locked';

// Coordinates are percentages of the sky. The stars and their connecting
// paths share the same coordinate system at every viewport width.
const routes: Record<string, Point[]> = {
  geometry: [[24, 60], [75, 28]],
  patterns4: [[24, 60], [75, 28]],
  data: [[14, 58], [38, 23], [62, 58], [86, 23]],
  fractions3: [
    [16,10],[50,10],[84,10],
    [84,34],[16,34],
    [16,58],[84,58],
    [84,82],[50,82],[16,82],
  ],
  angles4: [
    [16,14],[50,14],[84,14],
    [84,45],[50,45],[16,45],
    [16,76],[50,76],[84,76],
  ],
  finance: [
    [13, 12], [43, 9], [74, 12],
    [87, 34], [56, 32], [25, 34],
    [13, 56], [38, 54], [62, 56], [87, 54],
    [75, 78], [44, 80], [13, 78],
  ],
};

const pathIcons: Record<string, typeof Shapes> = {
  geometry: Shapes, data: ChartColumn, finance: Coins, place3: Blocks, place4: ListOrdered, sums3: Calculator, groups3: Grid3X3,
  divide3: Divide, measure3: Pentagon, products4: Sigma, angles4: TriangleRight, fractions3: ChartPie, time3: Clock3, charts3: ChartBar, decimals4: ChartScatter, patterns4: TableProperties,
};

function staggeredRoute(count: number): Point[] {
  // Stagger the two rows so the labels have space on small touchscreens.
  return Array.from({length: count}, (_, i): Point => [15 + i * 70 / Math.max(1, count - 1), i % 2 ? 20 : 60]);
}

// Short labels keep the map readable. The detail panel uses the full
// objective and all TEKS codes from the selected curriculum step.
const labels: Record<string, [string, string]> = {
  '4.5C': ['Formulas', 'Fórmulas'],
  '4.5D': ['The garden', 'El jardín'],
  '7.6G': ['Graphs', 'Gráficas'],
  '7.12A': ['Wait times', 'Esperas'],
  '7.6F': ['Samples', 'Muestras'],
  '7.12C': ['Two schools', 'Dos escuelas'],
  '7.13A': ['Taxes', 'Impuestos'],
  '7.13F': ['Deals', 'Ofertas'],
  '7.13E': ['Interest', 'Interés'],
  '7.13B': ['Budget', 'Presupuesto'],
  '7.13D': ['Family costs', 'Gastos'],
  '7.13C': ['Net worth', 'Patrimonio'],
  '8.12E': ['Payments', 'Pagos'],
  '8.12A': ['Rates', 'Tasas'],
  '8.12B': ['Loans', 'Préstamos'],
  '8.12D': ['Growth', 'Crecimiento'],
  '8.12C': ['Saving', 'Ahorro'],
  '8.12F': ['Choices', 'Decisiones'],
  '8.12G': ['College', 'Universidad'],
  '3.7B': ['Perimeter', 'Perímetro'],
  '3.6C': ['Area', 'Área'],
  '4.4C': ['Area models', 'Modelos de área'],
  '5.10A': ['Types of tax', 'Tipos de impuestos'],
  '5.10C': ['Ways to pay', 'Formas de pago'],
  '5.10F': ['Balance a budget', 'Equilibrar un presupuesto'],
  '6.12C': ['Data summaries', 'Resúmenes de datos'],
  '6.12D': ['Categories', 'Categorías'],
  '6.14C': ['Account balances', 'Saldos de cuentas'],
  '6.14G': ['College costs', 'Costos universitarios'],
  '7.3B': ['Rational numbers', 'Números racionales'],
  '7.4B': ['Unit rates', 'Tasas unitarias'],
  '7.4C': ['Proportions', 'Proporciones'],
  '7.4D': ['Percents', 'Porcentajes'],
};

function arc([x, y]: Point, [endX, endY]: Point, staggered: boolean) {
  const dx = endX - x;
  const dy = endY - y;
  // A narrow diagonal between successive staggered stars is not a row turn.
  if (!staggered && Math.abs(dx) < 15) {
    // Turn the path around the outside of a row, clear of its labels.
    const bend = x < 50 ? 1 : 99;
    return `M${x} ${y} C${bend} ${y} ${bend} ${endY} ${endX} ${endY}`;
  }
  const lift = Math.abs(dy) < 8 ? -4 : 0;
  return `M${x} ${y} C${x + dx * .46} ${y + lift} ${endX - dx * .46} ${endY + lift} ${endX} ${endY}`;
}

function SkyArt() {
  const id = useId();
  return <svg className={styles.skyArt} viewBox="0 0 800 480" preserveAspectRatio="xMidYMid slice"
    aria-hidden="true" focusable="false">
    <defs>
      <pattern id={id + 'dots'} width="179" height="173" patternUnits="userSpaceOnUse">
        <g fill="#cee7ff">
          <circle cx="14" cy="100" r="1.5" /><circle cx="53" cy="26" r="1.1" />
          <circle cx="145" cy="140" r="1.6" /><circle cx="85" cy="73" r="1.2" />
          <path d="M105 22l1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5Z" opacity=".8" />
          <path d="M42 137l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" />
          <path d="M151 40h2v2h-2zM118 87h2v2h-2zM22 45h2v2h-2zM9 164h2v2H9zM96 127h2v2h-2z" opacity=".55" />
        </g>
      </pattern>
      <linearGradient id={id + 'gas'} x2="1" y2="1">
        <stop stopColor="#abeaff" /><stop offset=".37" stopColor="#6999f6" />
        <stop offset=".7" stopColor="#4850b8" /><stop offset="1" stopColor="#242166" />
      </linearGradient>
      <linearGradient id={id + 'mist'} x2=".8" y2=".45">
        <stop stopColor="#97d9ff" stopOpacity="0" /><stop offset=".55" stopColor="#bfb7ff" stopOpacity=".5" />
        <stop offset="1" stopColor="#5b9bff" stopOpacity="0" />
      </linearGradient>
      <clipPath id={id + 'disc'}><circle r="63" /></clipPath>
    </defs>
    <path d="M-10 347Q220 443 432 219T840 58" fill="none" stroke={`url(#${id}mist)`} strokeWidth="68" opacity=".12" />
    <path d="M-50 104Q160 -15 456 58T850 166M-12 461Q425 451 720 171" fill="none" stroke="#accfff" strokeWidth="1" opacity=".13" />
    <path d="M0 0H800V480H0Z" fill={`url(#${id}dots)`} opacity=".72" />
    <g transform="translate(683 433) rotate(-21)" className={styles.world}>
      <ellipse rx="116" ry="24" fill="none" stroke="#b8c2ff" strokeWidth="10" opacity=".75" />
      <circle r="63" fill={`url(#${id}gas)`} />
      <g clipPath={`url(#${id}disc)`} fill="none" stroke="#d3f4ff" opacity=".35">
        <path d="M-74 -37Q5 -19 77 -37M-74 24Q5 50 77 24" strokeWidth="11" />
        <path d="M-68 -21Q3 -6 75 -21M-62 40Q0 59 62 40" strokeWidth="4" />
      </g>
      <path d="M-116 0a116 24 0 0 0 232 0" fill="none" stroke="#d6d7ff" strokeWidth="10" />
      <path d="M-127 0a127 30 0 0 0 254 0" fill="none" stroke="#d5e5ff" strokeWidth="1.5" />
      <circle cx="90" cy="-67" r="10" fill={`url(#${id}gas)`} />
    </g>
    <g className={styles.ship} transform="translate(152 113) rotate(37)">
      <path d="M0 58C-9 90-158 84-227 168" fill="none" stroke="#8cdfff" strokeWidth="3" strokeDasharray="2 8" strokeLinecap="round" />
      <path d="M-10 29Q-10 48 0 62Q10 48 10 29Z" fill="#f68a49" />
      <path d="M-5 29Q-5 45 0 48Q5 45 5 29Z" fill="#fff3a8" />
      <path d="M-16 -1Q-36 19-27 36L-12 23H12L27 36Q36 19 16 -1Z" fill="#ff995b" />
      <rect x="-11" y="23" width="22" height="8" rx="4" fill="#779ff1" />
      <path d="M0 -45Q-27 -20-13 24H13Q27 -20 0 -45" fill="#f2f6ff" />
      <path d="M0 -45Q11 -8 2 24H13Q27 -20 0 -45" fill="#afccff" />
      <path d="M0 -45Q-10 -36-13 -23H13Q10 -36 0 -45" fill="#ff995b" />
      <circle cy="-5" r="10" fill="#213d7d" stroke="#7f9ceb" strokeWidth="3" />
      <circle cx="-3" cy="-8" r="3" fill="#94defc" />
    </g>
  </svg>;
}

// Only this selection is local. Completion, assignment and destinations all
// come from the same progression model as My Lesson and the teacher view.
export function KnowledgeGalaxy({pilot, topic, locale, progress, today=false}: GalaxyProps) {
  const lang = locale === 'es' ? 1 : 0;
  const t = (en: string, es: string) => lang ? es : en;
  const [gradeQuery,setGradeQuery]=useState('');
  const unitList=useUnitList(topic.id);
  const [selection, setSelection] = useState<string | null>(null);
  const details = useRef<HTMLElement>(null);
  const id = useId();
  const current = pathLimit(topic, progress);
  const hold = pathHold(topic, progress);
  const stars = nextStepIndex(topic, progress);
  const following = adjacentTopic(pilot,topic);
  const count = topic.steps.length;
  const finished = current === count;
  const picked = topic.steps.findIndex(s => s.id === selection);
  const due = finished ? topic.steps.findIndex(s => progress.work[s.id]?.guidedRevision) : -1;
  const index = picked >= 0 ? picked : due >= 0 ? due : Math.min(current, count - 1);
  const step = topic.steps[index];
  const status = (i: number): State => i < current ? 'earned' : i === current ? 'current' :
    i === current + 1 ? 'next' : 'locked';
  const open = index <= current;
  const earned = index < current && stepDone(step, progress);
  const work = progress.work[step.id];
  const held = hold?.index === index ? hold : null;
  const optional = optionalReviews(step);
  const started = work?.explored;
  const settled = pilotStats([step], progress).solved;
  const wideRoute=topic.lab==='investigation'&&count>=7;
  const staggered = !routes[topic.id]&&!wideRoute;
  const route = routes[topic.id] ?? (wideRoute?routes.angles4.slice(0,count):staggeredRoute(count));
  const allSteps = pilot.topics.flatMap(path => path.steps);
  const name = (code: string) => allSteps.find(s => s.codes.includes(code))?.lessonTitle[lang] ?? labels[code]?.[lang] ?? code;
  const followUp = topic.steps.findIndex((s, i) => i !== index &&
    (progress.work[s.id]?.judgment === 'explain' || progress.work[s.id]?.judgment === 'reteach'));
  const words = {
    earned: t('Star earned', 'Estrella ganada'),
    current: t('Your step', 'Tu paso'),
    next: t('Up next', 'Siguiente'),
    locked: t('Locked', 'Bloqueado'),
    held: t('Review first', 'Repasa primero'),
  };
  const heldWords = {
    review: words.held,
    check: t('New questions ready', 'Preguntas nuevas listas'),
    wait: t('Waiting for your teacher', 'Esperando a tu docente'),
  };
  const fresh = freshOpen(topic, index, progress);
  const totalSteps = pilot.topics.reduce((n, path) => n + path.steps.length, 0);
  const totalStars = pilot.topics.reduce((n, path) => n + nextStepIndex(path, progress), 0);
  function select(i: number) {
    setSelection(topic.steps[i].id);
    // The detail follows the map on narrow screens. Keep its action above
    // the fixed student navigation without moving keyboard focus.
    if (window.matchMedia('(max-width: 960px)').matches) {
      requestAnimationFrame(() => details.current?.scrollIntoView({block: 'nearest', behavior: 'instant'}));
    }
  }

  return <section className={styles.galaxy} data-texas-galaxy={today?undefined:topic.id}
    data-texas-entry={today?'student':undefined}
    data-workspace-screen={today?'today':'galaxy'} aria-labelledby={id + 'heading'}>
    <div className={styles.heading}>
      {today ? <div className={styles.assignment}>
        <span><ClipboardCheck aria-hidden="true" size={17}/>{t('Assigned by your teacher', 'Asignada por tu docente')}</span>
        <h1 id={id + 'heading'}><BookOpen aria-hidden="true" />{topic.title[lang]}</h1>
      </div> : <h1 id={id + 'heading'}><Orbit aria-hidden="true" />{t('Knowledge Galaxy', 'Galaxia del conocimiento')}</h1>}
      <div className={styles.collection}>
        <Star aria-hidden="true" size={21} fill="#ffcc59" stroke="#925604" />
        {t(`${totalStars} of ${totalSteps} stars`, `${totalStars} de ${totalSteps} estrellas`)}
      </div>
    </div>
    {!today && <GradeFilter locale={locale} query={gradeQuery} onChange={setGradeQuery}/>}
    {!today && <nav ref={unitList} className={styles.paths} aria-label={t('Learning paths', 'Rutas de aprendizaje')}>
      {orderedPaths(pilot.topics).filter(p=>!gradeQuery || p.steps.some(s=>'G'+s.grade===gradeQuery)).map(path => {
        const assigned = progress.assigned === path.id;
        const Icon = pathIcons[path.id] ?? BookOpen;
        const grade = [...new Set(path.steps.map(s => s.grade))].join('–');
        const gradeName = t(grade.includes('–') ? 'Grades' : 'Grade', grade.includes('–') ? 'Grados' : 'Grado');
        const pathCount = nextStepIndex(path, progress);
        const assignedText = t('Assigned by your teacher', 'Tu docente te asignó esta ruta');
        return <Link key={path.id} prefetch={false} href={galaxyHref(path.id)} className={styles.path}
          data-galaxy-topic={path.id} data-assigned={assigned}
          aria-current={path.id === topic.id ? 'page' : undefined}
          aria-label={`${path.title[lang]}, ${gradeName} ${grade}, ${pathCount}/${path.steps.length}${assigned ? ', ' + assignedText : ''}`}>
          <span className={styles.pathIcon}><Icon size={22} aria-hidden="true" /></span>
          <span className={styles.pathText}>
            <strong className={styles.longName}>{path.title[lang]}</strong>
            <strong className={styles.shortName}>{path.short[lang]}</strong>
            <small>{gradeName} {grade} · {unitLabel(path)}</small>
          </span>
          {assigned && <span className={styles.assigned} title={assignedText}>
            <ClipboardCheck aria-hidden="true" size={15} />
          </span>}
        </Link>;
      })}
    </nav>}

    <div className={styles.board} data-topic={topic.id} data-lab={topic.lab} data-long-path={wideRoute||undefined} data-staggered={staggered ? count : undefined}>
      <section className={styles.sky} aria-labelledby={id + 'map'}>
        <SkyArt />
        <div className={styles.mapTop}>
          <h2 id={id + 'map'}>{finished ? t('All stars earned!', '¡Ganaste todas las estrellas!') :
            unitLabel(topic)+' · '+topic.short[lang]}</h2>
          <div className={styles.progress}>
            <progress value={stars} max={count} aria-label={t('Steps completed', 'Pasos completados')} />
            <span>{stars} / {count}</span>
          </div>
        </div>
        <div className={styles.chart}>
          <svg className={styles.arcs} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {route.slice(1).map((point, i) => <path key={i} d={arc(route[i], point, staggered)} data-traveled={i < current}
              vectorEffect="non-scaling-stroke" />)}
          </svg>
          <ol className={styles.stars} aria-label={topic.title[lang]}>
            {topic.steps.map((s, i) => {
              const [x, y] = route[i];
              const code = s.codes[0];
              const state = status(i);
              return <li key={s.id} style={{left: x + '%', top: y + '%'}}>
                <button type="button" className={styles.planet} data-planet={code} data-status={state}
                  aria-pressed={index === i} aria-current={state === 'current' ? 'step' : undefined}
                  title={s.lessonTitle[lang]} aria-controls={id + 'objective'} onClick={() => select(i)}
                  aria-label={`${t('Step', 'Paso')} ${i + 1}, ${s.lessonTitle[lang]}, ${s.codes.join(', ')}, ${i === hold?.index ? heldWords[hold.stage] : words[state]}${state === 'next' ? ', ' + words.locked : ''}`}>
                  <span className={styles.orb} aria-hidden="true">
                    <Star className={styles.star} fill="currentColor" strokeWidth={1.6} />
                    <strong>{i + 1}</strong>
                    {state !== 'current' && <span className={styles.mark}>
                      {state === 'earned' ? <Check strokeWidth={3} /> : <LockKeyhole strokeWidth={2.6} />}
                    </span>}
                  </span>
                  <span className={styles.planetName}>{s.short?.[lang] ?? labels[code]?.[lang] ?? s.lessonTitle[lang]}</span>
                </button>
              </li>;
            })}
          </ol>
        </div>
        <div className={styles.legend} aria-hidden="true">
          <span><Check size={15} />{t('Earned', 'Ganada')}</span>
          {!finished && <span><Star size={14} fill="currentColor" />{words.current}</span>}
          {current + 1 < count && <span><i />{words.next}</span>}
          {current + 1 < count && <span><LockKeyhole size={13} />{words.locked}</span>}
        </div>
      </section>

      <section className={styles.detail} ref={details} data-galaxy-detail={step.codes[0]}
        id={id + 'objective'} aria-labelledby={id + 'title'}>
        <div className={styles.objective} aria-live="polite" aria-atomic="true">
          <div className={styles.level}>
            <span>{t('Grade', 'Grado')} {step.grade}</span>
            <span>{t(`Step ${index + 1} of ${count}`, `Paso ${index + 1} de ${count}`)}</span>
          </div>
          <h2 id={id + 'title'}>{step.lessonTitle[lang]}</h2>
          <p>{step.title[lang]}</p>
          <div className={styles.meta}>
            <span>TEKS {step.codes.join(' · ')}</span>
            {earned ? <strong><Check size={16} strokeWidth={3} aria-hidden="true" />{words.earned}</strong>
              : held ? <span data-galaxy-hold={held.by} data-hold-stage={held.stage}>{heldWords[held.stage]}</span>
              : open ? <span>{started
                ? t(`${settled}/${step.questions.length} solved`, `${settled}/${step.questions.length} resueltas`)
                : t(`${step.questions.length} questions`, `${step.questions.length} preguntas`)}</span>
              : <span><LockKeyhole size={15} aria-hidden="true" />{words.locked}</span>}
            {step.retest && open && <span data-galaxy-retest={work?.retest ? 'submitted' : 'open'}>
              {work?.retest ? t('Independent check submitted', 'Comprobación independiente entregada')
                : work?.guidedRevision ? t('New independent check due', 'Nueva comprobación independiente pendiente')
                : t('One independent check', 'Una comprobación independiente')}
            </span>}
          </div>
        </div>
        {work?.judgment && <p className={styles.judgment} data-galaxy-judgment={work.judgment} role="status">
          <strong>{t('From your teacher', 'De tu docente')}</strong>
          {work.judgment === 'advance' ? t('You’re ready to move on.', 'Ya puedes avanzar.')
            : work.judgment === 'explain' ? t('Show your teacher how you found your answer.', 'Muéstrale a tu docente cómo encontraste tu respuesta.')
            : t('Try the example again with your teacher.', 'Repite el ejemplo con tu docente.')}
        </p>}
        {held && (held.by === 'mastery' || held.stage !== 'review') && <p className={styles.judgment} role="status">
          {held.stage === 'wait' ? t('Review finished. Ask your teacher to check your work.', 'Repaso terminado. Pide a tu docente que revise tu trabajo.')
            : held.stage === 'check' ? t('Try three new questions to show what you know now.', 'Prueba tres preguntas nuevas para mostrar lo que sabes ahora.')
            : t('Work through the example once more. Then try three new questions.', 'Trabaja el ejemplo una vez más. Después prueba tres preguntas nuevas.')}
        </p>}
        {needsHelp(topic, step, progress) && <p className={styles.judgment} data-galaxy-help role="status">
          {t('Ask your teacher to go over this step with you.', 'Pide a tu docente que repase este paso contigo.')}
        </p>}
        {open ? <Link className={styles.start} data-galaxy-start
          data-galaxy-review={work?.judgment === 'reteach' ? step.codes[0] : undefined}
          href={lessonHref(topic.id, step.codes[0], work?.guidedRevision ? lastPage(step) : held?.stage === 'check' ? freshPage(step, progress) : held || work?.judgment === 'reteach' ? 0 : undefined)}>
          {held?.stage === 'check' ? t('Try new questions', 'Probar preguntas nuevas')
            : held || work?.judgment === 'reteach' ? t('Review the example', 'Repasar el ejemplo')
            : work?.guidedRevision ? t('Open independent check', 'Abrir la comprobación independiente')
            : earned ? t('Review lesson', 'Repasar la lección') : started
            ? t('Continue my lesson', 'Continuar mi lección') : t('Start my lesson', 'Comenzar mi lección')}
          <ArrowRight size={20} aria-hidden="true" />
        </Link> : <div className={styles.blocked}>
          <p>{hold ? t(`Review step ${current + 1} to open this star.`, `Repasa el paso ${current + 1} para abrir esta estrella.`) : current + 1 === index
            ? t(`Finish step ${current + 1} to unlock this star.`, `Completa el paso ${current + 1} para desbloquear esta estrella.`)
            : t(`Finish steps ${current + 1}–${index} to unlock this star.`, `Completa los pasos ${current + 1}–${index} para desbloquear esta estrella.`)}</p>
          <button className={styles.start} type="button" data-galaxy-current onClick={() => select(current)}>
            {t('Go to my step', 'Ir a mi paso')}<ArrowRight size={19} aria-hidden="true" />
          </button>
        </div>}
        {fresh && !held && <Link className={styles.next} data-galaxy-fresh href={lessonHref(topic.id, step.codes[0], freshPage(step, progress))}>
          {t('Show what you know · 3 new questions', 'Muestra lo que sabes · 3 preguntas nuevas')} <ChevronRight size={16} aria-hidden="true"/>
        </Link>}
        {[step.prerequisites,optional].map((codes,kind) => codes && (codes.length || !optional) ? <div key={kind} className={styles.prior}>
          <h3>{kind ? t('Optional review', 'Repaso opcional') : t('Builds on', 'Se basa en')}</h3>
          {codes.length ? <ul>{codes.map(code => {
            const position = topic.steps.findIndex(s => s.codes.includes(code));
            const linked = open && position < 0 && reviewStep(pilot, step, code);
            return <li key={code}>{linked
              ? <Link href={supportHref(topic.id, step.codes[0]!, code)} data-galaxy-support={code}>
                  {work?.support?.includes(code) && <Check size={15} aria-label={t('Reviewed', 'Repasado')} />}
                  {t('Review', 'Repasar')} {code} <small>{name(code)}</small><ChevronRight size={14} aria-hidden="true" />
                </Link>
              : position >= 0 ? <button type="button" onClick={() => select(position)} aria-controls={id + 'objective'}>
                  {name(code)} <small>{code}</small><ChevronRight size={14} aria-hidden="true" />
                </button> : <span>{name(code)} <small>{code}</small></span>}
            </li>;
          })}</ul> : <p>{t('No earlier steps needed.', 'No necesitas completar pasos previos.')}</p>}
        </div> : null)}
        {finished && following && <Link prefetch={false} className={styles.next} data-next-unit={following.id} href={galaxyHref(following.id)}>
          {following.steps[0].unit} · {following.short[lang]} <ChevronRight size={16} aria-hidden="true"/>
        </Link>}
        {finished && topic.id==='place4' && <Link prefetch={false} className={styles.next} data-galaxy-to-402 href={galaxyHref('decimals4')}>
          {t('4-02 · Explore decimals','4-02 · Explorar decimales')} <ChevronRight size={16} aria-hidden="true"/>
        </Link>}
        {finished && topic.id==='decimals4' && <Link prefetch={false} className={styles.next} data-galaxy-to-403 href={galaxyHref('products4')}>
          {t('4-03 · Multiply and divide','4-03 · Multiplicar y dividir')} <ChevronRight size={16} aria-hidden="true"/>
        </Link>}
        {finished && (topic.id==='decimals4'||topic.id==='products4') && <Link prefetch={false} className={styles.next} data-galaxy-to-404 href={galaxyHref('patterns4')}>
          {t('4-04 · Problems and patterns','4-04 · Problemas y patrones')} <ChevronRight size={16} aria-hidden="true"/>
        </Link>}
        {finished && topic.id==='time3' && <Link className={styles.next} data-galaxy-to-308 href={galaxyHref('charts3')}>
          {t('3-08 · Collect and graph data','3-08 · Reunir datos y hacer gráficas')} <ChevronRight size={16} aria-hidden="true"/>
        </Link>}
        {finished && topic.id==='geometry' && <Link className={styles.next} data-garden-reopen href={lessonHref('geometry')}>
          {t('4.5D · Try another garden','4.5D · Otro jardín')} <ChevronRight size={16} aria-hidden="true"/>
        </Link>}
        {finished && (topic.id==='products4'||topic.id==='angles4') &&
          <Link className={styles.next} data-galaxy-to-407 href={galaxyHref('geometry')}>
            {t('4-07 · Perimeter and area','4-07 · Perímetro y área')} <ChevronRight size={16} aria-hidden="true"/>
          </Link>}
        {followUp >= 0 && <button type="button" className={styles.next} data-galaxy-follow-up={topic.steps[followUp].codes[0]}
          aria-controls={id + 'objective'} onClick={() => select(followUp)}>
          <span>{t('Teacher feedback', 'Comentario de tu docente')}</span>
          <strong>{topic.steps[followUp].lessonTitle[lang]}<ChevronRight size={17} aria-hidden="true" /></strong>
        </button>}
        {index < count - 1 && <button type="button" className={styles.next}
          aria-controls={id + 'objective'} onClick={() => select(index + 1)}>
          <span>{earned ? t('Next step', 'Paso siguiente') : t('Next to unlock', 'Siguiente paso')}</span>
          <strong>{topic.steps[index + 1].lessonTitle[lang]}<ChevronRight size={17} aria-hidden="true" /></strong>
        </button>}
      </section>
    </div>
    {today && <Link className={styles.allPaths} data-all-texas-paths href={galaxyHref(topic.id)}>
      <Orbit aria-hidden="true" size={20} />
      {t('All paths in Knowledge Galaxy','Todas las rutas de la Galaxia del conocimiento')}
      <ArrowRight aria-hidden="true" size={17} />
    </Link>}
  </section>;
}
