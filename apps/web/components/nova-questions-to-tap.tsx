'use client';

import {useSpanishSupport} from '@/hooks/use-spanish-support';

type Tap = {readonly text: string; readonly draft?: string};

/** Ready questions for a page, or short replies to an answer on that page. */
export function NovaQuestionsToTap({
  answered,
  assessment,
  disabled,
  kind,
  lastQuestion,
  locale,
  onDraft,
  onSend,
}: {
  /** The question on this page is answered, so a hint is no longer useful. */
  answered: boolean;
  assessment: boolean;
  disabled: boolean;
  kind: 'starters' | 'replies';
  lastQuestion?: string;
  locale: 'en' | 'es';
  onDraft: (draft: string) => void;
  onSend: (question: string) => void;
}) {
  const es = locale === 'es';
  // A class set to English only gets English answers, whatever is asked.
  const twoLanguages = useSpanishSupport();
  const inSpanish = es ? 'Dilo en español' : 'Say it in Spanish';
  const inEnglish = es ? 'Dilo en inglés' : 'Say it in English';
  const other = es ? inEnglish : inSpanish;
  const back = es ? inSpanish : inEnglish;

  const taps: readonly Tap[] = kind === 'replies'
    ? [
        {text: es ? 'Ya entiendo. ¡Ponme a prueba!' : 'I get it. Check me!'},
        {text: es ? 'Explícalo de otra manera' : 'Explain it another way'},
        ...(twoLanguages ? [{text: lastQuestion === other ? back : other}] : []),
      ]
    : [
        {text: answered
          ? (es ? 'Explica la respuesta' : 'Explain the answer')
          : (es ? 'Dame una pista' : 'Give me a hint')},
        // A quiz page offers help with words, never an explanation to copy.
        ...(assessment || answered ? [] : [{text: es ? 'Explica esta página' : 'Explain this page'}]),
        {
          text: es ? '¿Qué significa esta palabra?' : 'What does this word mean?',
          // The student adds the word, then sends.
          draft: es ? '¿Qué significa esta palabra? ' : 'What does this word mean? ',
        },
        ...(assessment ? [] : [{text: es ? 'Muéstrame otro ejemplo' : 'Show me another example'}]),
      ];

  return <div
    aria-label={kind === 'replies'
      ? (es ? 'Respuestas para tocar' : 'Replies to tap')
      : (es ? 'Preguntas para tocar' : 'Questions to tap')}
    aria-live="off"
    className="lesson-shell2__nova-taps"
    data-nova-taps={kind}
    role="group"
  >
    {taps.map(({draft, text}) => <button
      disabled={disabled}
      key={text}
      onClick={() => draft ? onDraft(draft) : onSend(text)}
      type="button"
    >{text}</button>)}
  </div>;
}
