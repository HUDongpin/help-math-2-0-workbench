'use client';

import {ArrowRight, Check, ChevronRight, House, Languages, Monitor, Search, Star, Trash2, X} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {Link} from '@/i18n/navigation';
import {gradeHref, studyKey, unitHref, type StudyCard} from '@/lib/texas-study';
import styles from './catalog.module.css';

type Props = {cards: StudyCard[]; locale: 'en' | 'es'; grade?: number; unit?: string};
const prefix = 'helpmath:texas-study:';
const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const grades = [3, 4, 5, 6, 7, 8];

function readProgress(cards: StudyCard[]) {
  const done = new Set<string>();
  try {
    for (const card of cards) {
      const raw = localStorage.getItem(studyKey(card));
      if (!raw) continue;
      try {
        if (JSON.parse(raw)?.done === true) done.add(card.id);
      } catch { /* An unreadable record does not count toward completion. */ }
    }
    return done;
  } catch {
    return null;
  }
}

// The same ordered lesson links appear in the text list below the map.
function StarMap({cards, lang, done}: {cards: StudyCard[]; lang: 0 | 1; done: Set<string>}) {
  const rows = Math.ceil(cards.length / 4);
  const columns = Math.ceil(cards.length / rows);
  const points = cards.map((_, i) => {
    const row = Math.floor(i / columns);
    const col = row % 2 ? columns - 1 - i % columns : i % columns;
    const x = (col + .5) * 100 / columns;
    const y = (row + (col % 2 ? .39 : .61)) * 100 / rows;
    return {x, y};
  });
  return <nav className={styles.sky} data-study-map aria-label={lang ? 'Mapa de lecciones' : 'Lesson map'}>
    <div className={styles.constellation} style={{height: rows * 84 + 32}}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polyline fill="none" stroke="#9ccaff" strokeWidth="2" strokeDasharray="5 7" strokeLinecap="round"
          vectorEffect="non-scaling-stroke" points={points.map(p => p.x + ',' + p.y).join(' ')} />
      </svg>
      {cards.map((card, i) => {
        const earned = done.has(card.id);
        const label = (i + 1) + '. ' + card.title[lang] + (earned ? (lang ? ' · Completada' : ' · Completed') : '');
        return <Link key={card.id} href={card.href} prefetch={false} className={styles.star}
          data-study-star={card.codes[0]} data-complete={earned} aria-label={label} title={label}
          style={{left: points[i].x + '%', top: points[i].y + '%'}}>
          <Star fill="currentColor" strokeWidth={1.2} aria-hidden="true" size={56} />
          <span>{i + 1}</span>
          {earned && <Check size={19} aria-hidden="true" />}
        </Link>;
      })}
    </div>
  </nav>;
}

export function TexasCatalog({cards, locale, grade, unit}: Props) {
  const es = locale === 'es';
  const lang = es ? 1 : 0;
  const t = (en: string, spanish: string) => es ? spanish : en;
  const [query, setQuery] = useState('');
  const search = useRef<HTMLInputElement>(null);
  const [saved, setSaved] = useState<Set<string> | null>();
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    function refresh() { setSaved(readProgress(cards)); }
    function changed(event: StorageEvent) {
      if (!event.key || event.key.startsWith(prefix)) {
        refresh();
        setCleared(false);
      }
    }
    let active = true;
    queueMicrotask(() => { if (active) refresh(); });
    window.addEventListener('pageshow', refresh);
    window.addEventListener('storage', changed);
    return () => {
      active = false;
      window.removeEventListener('pageshow', refresh);
      window.removeEventListener('storage', changed);
    };
  }, [cards]);

  function clearProgress() {
    if (!window.confirm(t(
      'Clear all Texas self-study progress in this browser for grades 3–8? This cannot be undone.',
      '¿Borrar todo el progreso de estudio independiente de Texas de los grados 3 a 8 en este navegador? No se puede deshacer.',
    ))) return;
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key?.startsWith(prefix)) localStorage.removeItem(key);
      }
      setSaved(new Set());
      setCleared(true);
    } catch {
      setCleared(false);
      setSaved(null);
    }
  }

  const done = saved ?? new Set<string>();
  const gradeLabel = (g: number) => t('Grade ', 'Grado ') + g;
  const completed = (items: StudyCard[]) => items.filter(c => done.has(c.id)).length;
  const lessonCount = (n: number) => n + (n === 1 ? t(' lesson', ' lección') : t(' lessons', ' lecciones'));
  const currentGrade = unit ? cards.find(c => c.unit === unit)?.grade : grade;
  const items = cards.filter(c => unit ? c.unit === unit : !grade || c.grade === grade);
  const units = [...new Set(items.map(c => c.unit))].sort();
  const here = unit ? unitHref(unit) : grade ? gradeHref(grade) : '/texas';
  const terms = normalize(query.trim()).split(/\s+/).filter(Boolean);
  const searching = terms.length > 0;
  const results = searching ? cards.filter(c => {
    const text = normalize([c.unit, ...c.unitTitle, ...c.title, ...c.codes.map(code => 'TEKS ' + code)].join(' '));
    return terms.every(term => text.includes(term));
  }) : items;
  const title = unit ? items[0].unitTitle[lang] : grade ? gradeLabel(grade) : t('Texas Math', 'Matemáticas de Texas');
  const hint = unit
    ? t('Choose any star or lesson to start.', 'Elige una estrella o lección para comenzar.')
    : grade ? t('Choose a unit to explore its lessons.', 'Elige una unidad para explorar sus lecciones.')
      : t('Choose a grade or find a lesson in English or Spanish.', 'Elige un grado o busca una lección en inglés o en español.');

  return <main id="main-content" data-texas-catalog={unit ?? grade ?? 'all'} className={styles.catalog} tabIndex={-1}>
    <div className={styles.inner}>
      <nav className={styles.trail} aria-label={t('Course navigation', 'Navegación del curso')}>
        <Link data-study-home href="/" prefetch={false}><House size={17} aria-hidden="true"/>{t('Home','Inicio')}</Link>
        {currentGrade && <><ChevronRight size={15} aria-hidden="true"/>
          <Link href="/texas" prefetch={false}>Texas TEKS</Link></>}
        {unit && currentGrade && <><ChevronRight size={15} aria-hidden="true"/>
          <Link href={gradeHref(currentGrade)} prefetch={false}>{gradeLabel(currentGrade)}</Link></>}
        <Link data-study-language className={styles.language} prefetch={false} href={here}
          locale={es ? 'en' : 'es'} lang={es ? 'en' : 'es'}>
          <Languages size={18} aria-hidden="true"/>{es ? 'English' : 'Español'}
        </Link>
      </nav>

      <header className={styles.hero}>
        <div className={styles.intro}>
          <div className={styles.kicker}>Texas TEKS · {unit ? t('Unit ', 'Unidad ') + unit : t('Self-study', 'Estudio independiente')}</div>
          <h1>{title}</h1>
          <p>{hint}</p>
          <div className={styles.counts}>
            {!unit && <span>{units.length} {t('units', 'unidades')}</span>}
            <span>{lessonCount(items.length)}</span>
            <span data-study-progress><Star aria-hidden="true" size={18} fill="currentColor"/>
              {completed(items)} / {items.length} {t('completed','completadas')}</span>
          </div>
        </div>
        {unit ? <StarMap cards={items} lang={lang} done={done}/> :
          <svg className={styles.art} viewBox="0 0 350 200" aria-hidden="true">
            <g transform="rotate(-20 176 100)" fill="none">
              <ellipse cx="176" cy="100" rx="169" ry="62" stroke="#83bfff" strokeDasharray="5 6" />
              <circle cx="176" cy="100" r="71" fill="#4fc6a6"/>
              <path d="M109 77Q150 52 207 91T244 80A71 71 0 0 0 109 77" fill="#8ee4cd"/>
              <path d="M109 123Q156 94 197 125T242 126A71 71 0 0 1 109 123" fill="#21a9b0"/>
              <path d="M105 86C-56 119 87 156 219 140S355 92 245 84" stroke="#ffdb66" strokeWidth="11"/>
              <circle cx="40" cy="64" r="11" fill="#ff9085"/>
              <circle cx="313" cy="136" r="9" fill="#a9ceff"/>
            </g>
            <path d="M304 18v32m-16-16h32M36 154v24m-12-12h24" stroke="#ffdb66" strokeWidth="7" strokeLinecap="round"/>
            <path d="M69 39l15 15m0-15L69 54M275 159h22m-22 13h22" stroke="#fff" strokeWidth="6" strokeLinecap="round"/>
          </svg>}
      </header>

      <div className={styles.search}>
        <Search size={21} aria-hidden="true"/>
        <input ref={search} value={query} onChange={e => setQuery(e.target.value)} type="search"
          data-study-search aria-label={t('Search all grades by lesson or TEKS code','Buscar en todos los grados por lección o código TEKS')}
          placeholder={t('Lesson or TEKS code','Lección o código TEKS')}/>
        {searching && <button type="button" onClick={() => {setQuery(''); search.current?.focus();}}
          aria-label={t('Clear search','Borrar búsqueda')}><X size={20} aria-hidden="true"/></button>}
      </div>
      <h2 aria-live="polite" aria-atomic="true" data-study-count={results.length}>{searching
        ? t('Search results', 'Resultados de búsqueda') + ' · ' + lessonCount(results.length)
        : unit ? t('Lessons', 'Lecciones') : grade ? t('Units', 'Unidades') : t('Grades 3–8', 'Grados 3 a 8')}</h2>
      {!results.length && <p>{t('Try a different word or code, such as 4.5C.', 'Prueba otra palabra o código, como 4.5C.')}</p>}
      {searching || unit ? <ol className={styles.lessons}>
        {results.map((card, index) => <li key={card.id}>
          <Link href={card.href} prefetch={false} data-study-lesson={card.codes[0]} data-complete={done.has(card.id)}>
            <span className={styles.number}>{done.has(card.id)
              ? <Check size={22} aria-label={t('Completed','Completada')}/> : searching ? 'G' + card.grade : index + 1}</span>
            <span>
              <strong>{card.title[lang]}</strong>
              <small>TEKS {card.codes.join(' / ')}{searching && ' · ' + card.unit + ' · ' + card.unitTitle[lang]}</small>
              {unit && !searching && <span className={styles.objective}>{card.objective[lang]}</span>}
            </span>
            <ChevronRight aria-hidden="true" size={20}/>
          </Link>
        </li>)}
      </ol> : <div className={styles.grid}>
        {(grade ? units : grades).map((key, index) => {
          const group = items.filter(c => typeof key === 'string' ? c.unit === key : c.grade === key);
          const count = completed(group);
          const isUnit = typeof key === 'string';
          return <Link className={styles.tile} data-accent={index % 6} key={key}
            data-study-grade={isUnit ? undefined : key} data-study-unit={isUnit ? key : undefined}
            href={isUnit ? unitHref(key) : gradeHref(key)} prefetch={false}>
            <span className={styles.number}>{isUnit ? index + 1 : key}</span>
            <span>
              {isUnit && <small>{t('Unit ', 'Unidad ') + key}</small>}
              <strong>{isUnit ? group[0].unitTitle[lang] : gradeLabel(key)}</strong>
              <small>{!isUnit && new Set(group.map(c => c.unit)).size + t(' units · ', ' unidades · ')}{lessonCount(group.length)}</small>
            </span>
            <ArrowRight aria-hidden="true" size={20}/>
            <span className={styles.meter}>
              <progress value={count} max={group.length} aria-label={t('Completed lessons', 'Lecciones completadas')}/>
              {count} / {group.length}
            </span>
          </Link>;
        })}
      </div>}

      <aside className={styles.device}>
        <Monitor size={23} aria-hidden="true"/>
        <div>
          <strong>{t('Practice on this device', 'Práctica en este dispositivo')}</strong>
          <p>{t('Progress stays in this browser. It does not count toward a school grade. Clear your progress when you finish on a shared device.',
            'El progreso se guarda en este navegador y no cuenta para tu calificación escolar. Si compartes el dispositivo, borra tu progreso al terminar.')}</p>
          <span role="status">{cleared ? t('Texas progress cleared.', 'Progreso de Texas borrado.') :
            saved === null && t('Unable to access browser storage.', 'No se pudo acceder al almacenamiento del navegador.')}</span>
        </div>
        <button type="button" data-study-clear onClick={clearProgress}>
          <Trash2 size={16} aria-hidden="true"/>{t('Clear Texas progress','Borrar progreso de Texas')}
        </button>
      </aside>
    </div>
  </main>;
}
