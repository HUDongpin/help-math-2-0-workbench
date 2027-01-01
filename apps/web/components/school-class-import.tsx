'use client';

import {Download, Trash2} from 'lucide-react';
import {useState} from 'react';

import {useImportedClassIds} from '@/hooks/use-teacher-class';
import {
  saveSchoolClasses,
  SCHOOL_CLASSES,
  schoolPlatform,
  schoolUserKey,
  type SchoolUser,
} from '@/lib/school-sign-in-demo';

import {useTrialDemo} from './auth/trial-demo';
import help from './teacher-help.module.css';
import styles from './school-class-import.module.css';

function ClassImport({es, user}: {es: boolean; user: SchoolUser}) {
  const {id: platform, classSource} = schoolPlatform(user.platform);
  const imported = useImportedClassIds();
  const [chosen, setChosen] = useState<readonly string[] | null>(null);
  const [message, setMessage] = useState('');
  const available = SCHOOL_CLASSES.filter(({id}) => !imported.includes(id));
  const lang = es ? 1 : 0;

  function change(next: readonly string[], text: string) {
    saveSchoolClasses(next);
    setChosen(null);
    setMessage(text);
  }

  return <section aria-labelledby="school-classes-title" className={help.list} data-school-classes={platform}>
    <div className={help.heading}>
      <h2 id="school-classes-title">{es ? 'Mis clases' : 'My classes'}</h2>
      <span>{es ? 'Demostración' : 'Demo'} · {classSource}</span>
    </div>
    <p>{es
      ? `Listas de clase ficticias. No se contacta a ${classSource} y solo se muestran nombres.`
      : `Made-up class lists. ${classSource} is not contacted, and only names are shown.`}</p>
    {imported.length > 0 && <ul>
      {SCHOOL_CLASSES.filter(({id}) => imported.includes(id)).map(({id, name, students}) =>
        <li key={id}>
          <div className={help.who}>
            <strong>{name[lang]}</strong>
            <span>{students.length} {es ? 'estudiantes · Aún sin resultados' : 'students · No results yet'}</span>
          </div>
          <details>
            <summary>{es ? 'Ver estudiantes' : 'See students'}</summary>
            <p>{students.join(', ')}</p>
          </details>
          <div className={help.buttons}>
            <button className={help.plain} type="button" onClick={() => change(
              imported.filter((item) => item !== id),
              es ? `Se quitó: ${name[1]}.` : `Removed ${name[0]}.`,
            )}>
              <Trash2 aria-hidden="true" size={17} /> {es ? 'Quitar' : 'Remove'}
              <span className={styles.hiddenText}>{name[lang]}</span>
            </button>
          </div>
        </li>)}
    </ul>}
    {available.length > 0 && <div className={styles.importer}>
      {chosen === null
        ? <div className={help.buttons}>
            <button className={help.primary} type="button" onClick={() => {
              setChosen(available.map(({id}) => id));
              setMessage('');
            }}>
              <Download aria-hidden="true" size={17} />
              {es ? `Importar de ${classSource}` : `Import from ${classSource}`}
            </button>
          </div>
        : <fieldset>
            <legend>{es ? 'Elige las clases que quieres importar' : 'Choose the classes to import'}</legend>
            {available.map(({id, name, students}) => <label key={id}>
              <input checked={chosen.includes(id)} type="checkbox" onChange={(event) =>
                setChosen(event.target.checked ? [...chosen, id] : chosen.filter((item) => item !== id))} />
              <span>{name[lang]} <small>{students.length} {es ? 'estudiantes' : 'students'}</small></span>
            </label>)}
            <div className={help.buttons}>
              <button className={help.primary} disabled={!chosen.length} type="button" onClick={() => change(
                [...imported, ...chosen],
                es
                  ? `Clases importadas: ${chosen.length}. Elige una en el menú Clase.`
                  : `Classes imported: ${chosen.length}. Choose one in the Class menu.`,
              )}>{es ? 'Importar clases' : 'Import classes'}</button>
              <button className={help.plain} type="button" onClick={() => setChosen(null)}>
                {es ? 'Cancelar' : 'Cancel'}
              </button>
            </div>
          </fieldset>}
    </div>}
    <p className={styles.status} role="status">{message}</p>
  </section>;
}

/** Shown only to a demo teacher who used a school sign-in. */
export function SchoolClassImport({locale}: {locale: 'en' | 'es'}) {
  const user = useTrialDemo()?.schoolUser;
  if (user?.role !== 'teacher') return null;
  // The key drops one teacher's list when another person signs in.
  return <ClassImport es={locale === 'es'} key={schoolUserKey(user)} user={user} />;
}
