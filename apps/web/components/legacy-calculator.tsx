'use client';

import {useEffect, useRef, useState} from 'react';

import {
  G4_L3_LEGACY_CALCULATOR_KEY_BOUNDS,
  INITIAL_LEGACY_CALCULATOR_STATE,
  legacyCalculatorKeyboardAction,
  modernCalculatorKeyboardAction,
  reduceLegacyCalculator,
  reduceModernCalculator,
  type LegacyCalculatorAction,
  type LegacyCalculatorSourceKey,
} from '@/lib/legacy-calculator';
import {
  INITIAL_SCIENTIFIC_CALCULATOR_STATE,
  basicStateFromScientific,
  reduceScientificCalculator,
  scientificCalculatorDisplay,
  scientificCalculatorKeyboardAction,
  scientificStateFromBasic,
  type ScientificCalculatorAction,
} from '@/lib/scientific-calculator';

export interface LegacyCalculatorEvidence {
  readonly behaviorKind:
    | 'ffdec-actionscript-static-candidate'
    | 'modern-support-only';
  readonly sourceAnimationId?: string;
  readonly sourceSwfSha256?: string;
  readonly panel?: Readonly<{
    asset: string;
    height: number;
    sha256: string;
    width: number;
  }>;
}

type CalculatorKey = Readonly<{
  action: LegacyCalculatorAction;
  className?: string;
  englishLabel: string;
  id: string;
  label: string;
  spanishLabel: string;
}>;

const LEGACY_KEYS: readonly CalculatorKey[] = Object.freeze([
  {
    action: {type: 'memory-add'},
    englishLabel: 'Add display to memory',
    id: 'memory-add',
    label: 'M+',
    spanishLabel: 'Sumar la pantalla a la memoria',
  },
  {
    action: {type: 'memory-recall-clear'},
    englishLabel: 'Recall and clear memory',
    id: 'memory-recall-clear',
    label: 'MRC',
    spanishLabel: 'Recuperar y borrar la memoria',
  },
  {
    action: {type: 'clear-display'},
    englishLabel: 'Clear display',
    id: 'clear-display',
    label: 'C',
    spanishLabel: 'Borrar la pantalla',
  },
  {
    action: {type: 'clear-entry'},
    englishLabel: 'Clear entry and pending operation',
    id: 'clear-entry',
    label: 'CE',
    spanishLabel: 'Borrar entrada y operación pendiente',
  },
  {
    action: {type: 'digit', digit: '1'},
    englishLabel: 'One',
    id: 'digit-1',
    label: '1',
    spanishLabel: 'Uno',
  },
  {
    action: {type: 'digit', digit: '2'},
    englishLabel: 'Two',
    id: 'digit-2',
    label: '2',
    spanishLabel: 'Dos',
  },
  {
    action: {type: 'digit', digit: '3'},
    englishLabel: 'Three',
    id: 'digit-3',
    label: '3',
    spanishLabel: 'Tres',
  },
  {
    action: {type: 'operator', operator: '/'},
    englishLabel: 'Divide',
    id: 'operator-divide',
    label: '÷',
    spanishLabel: 'Dividir',
  },
  {
    action: {type: 'digit', digit: '4'},
    englishLabel: 'Four',
    id: 'digit-4',
    label: '4',
    spanishLabel: 'Cuatro',
  },
  {
    action: {type: 'digit', digit: '5'},
    englishLabel: 'Five',
    id: 'digit-5',
    label: '5',
    spanishLabel: 'Cinco',
  },
  {
    action: {type: 'digit', digit: '6'},
    englishLabel: 'Six',
    id: 'digit-6',
    label: '6',
    spanishLabel: 'Seis',
  },
  {
    action: {type: 'operator', operator: '*'},
    englishLabel: 'Multiply',
    id: 'operator-multiply',
    label: '×',
    spanishLabel: 'Multiplicar',
  },
  {
    action: {type: 'digit', digit: '7'},
    englishLabel: 'Seven',
    id: 'digit-7',
    label: '7',
    spanishLabel: 'Siete',
  },
  {
    action: {type: 'digit', digit: '8'},
    englishLabel: 'Eight',
    id: 'digit-8',
    label: '8',
    spanishLabel: 'Ocho',
  },
  {
    action: {type: 'digit', digit: '9'},
    englishLabel: 'Nine',
    id: 'digit-9',
    label: '9',
    spanishLabel: 'Nueve',
  },
  {
    action: {type: 'operator', operator: '-'},
    englishLabel: 'Subtract',
    id: 'operator-subtract',
    label: '−',
    spanishLabel: 'Restar',
  },
  {
    action: {type: 'digit', digit: '0'},
    englishLabel: 'Zero',
    id: 'digit-0',
    label: '0',
    spanishLabel: 'Cero',
  },
  {
    action: {type: 'decimal'},
    englishLabel: 'Decimal point',
    id: 'decimal',
    label: '.',
    spanishLabel: 'Punto decimal',
  },
  {
    action: {type: 'equals'},
    englishLabel: 'Equals',
    id: 'equals',
    label: '=',
    spanishLabel: 'Igual',
  },
  {
    action: {type: 'operator', operator: '+'},
    englishLabel: 'Add',
    id: 'operator-add',
    label: '+',
    spanishLabel: 'Sumar',
  },
  {
    action: {type: 'percent'},
    className: 'lesson-shell2__calculator-key--percent',
    englishLabel: 'Percent',
    id: 'percent',
    label: '%',
    spanishLabel: 'Por ciento',
  },
  {
    action: {type: 'square-root'},
    className: 'lesson-shell2__calculator-key--square-root',
    englishLabel: 'Square root',
    id: 'square-root',
    label: '√',
    spanishLabel: 'Raíz cuadrada',
  },
]);

const MODERN_KEYS: readonly CalculatorKey[] = Object.freeze([
  {
    action: {type: 'clear-entry'},
    className: 'lesson-shell2__calculator-key--function',
    englishLabel: 'All clear',
    id: 'clear',
    label: 'AC',
    spanishLabel: 'Borrar todo',
  },
  {
    action: {type: 'toggle-sign'},
    className: 'lesson-shell2__calculator-key--function',
    englishLabel: 'Change sign',
    id: 'toggle-sign',
    label: '±',
    spanishLabel: 'Cambiar signo',
  },
  {
    action: {type: 'percent'},
    className: 'lesson-shell2__calculator-key--function',
    englishLabel: 'Percent',
    id: 'percent',
    label: '%',
    spanishLabel: 'Por ciento',
  },
  {
    action: {type: 'operator', operator: '/'},
    className: 'lesson-shell2__calculator-key--operator',
    englishLabel: 'Divide',
    id: 'operator-divide',
    label: '÷',
    spanishLabel: 'Dividir',
  },
  {
    action: {type: 'digit', digit: '7'},
    englishLabel: 'Seven',
    id: 'digit-7',
    label: '7',
    spanishLabel: 'Siete',
  },
  {
    action: {type: 'digit', digit: '8'},
    englishLabel: 'Eight',
    id: 'digit-8',
    label: '8',
    spanishLabel: 'Ocho',
  },
  {
    action: {type: 'digit', digit: '9'},
    englishLabel: 'Nine',
    id: 'digit-9',
    label: '9',
    spanishLabel: 'Nueve',
  },
  {
    action: {type: 'operator', operator: '*'},
    className: 'lesson-shell2__calculator-key--operator',
    englishLabel: 'Multiply',
    id: 'operator-multiply',
    label: '×',
    spanishLabel: 'Multiplicar',
  },
  {
    action: {type: 'digit', digit: '4'},
    englishLabel: 'Four',
    id: 'digit-4',
    label: '4',
    spanishLabel: 'Cuatro',
  },
  {
    action: {type: 'digit', digit: '5'},
    englishLabel: 'Five',
    id: 'digit-5',
    label: '5',
    spanishLabel: 'Cinco',
  },
  {
    action: {type: 'digit', digit: '6'},
    englishLabel: 'Six',
    id: 'digit-6',
    label: '6',
    spanishLabel: 'Seis',
  },
  {
    action: {type: 'operator', operator: '-'},
    className: 'lesson-shell2__calculator-key--operator',
    englishLabel: 'Subtract',
    id: 'operator-subtract',
    label: '−',
    spanishLabel: 'Restar',
  },
  {
    action: {type: 'digit', digit: '1'},
    englishLabel: 'One',
    id: 'digit-1',
    label: '1',
    spanishLabel: 'Uno',
  },
  {
    action: {type: 'digit', digit: '2'},
    englishLabel: 'Two',
    id: 'digit-2',
    label: '2',
    spanishLabel: 'Dos',
  },
  {
    action: {type: 'digit', digit: '3'},
    englishLabel: 'Three',
    id: 'digit-3',
    label: '3',
    spanishLabel: 'Tres',
  },
  {
    action: {type: 'operator', operator: '+'},
    className: 'lesson-shell2__calculator-key--operator',
    englishLabel: 'Add',
    id: 'operator-add',
    label: '+',
    spanishLabel: 'Sumar',
  },
  {
    action: {type: 'digit', digit: '0'},
    className: 'lesson-shell2__calculator-key--zero',
    englishLabel: 'Zero',
    id: 'digit-0',
    label: '0',
    spanishLabel: 'Cero',
  },
  {
    action: {type: 'decimal'},
    englishLabel: 'Decimal point',
    id: 'decimal',
    label: '.',
    spanishLabel: 'Punto decimal',
  },
  {
    action: {type: 'equals'},
    className: 'lesson-shell2__calculator-key--operator',
    englishLabel: 'Equals',
    id: 'equals',
    label: '=',
    spanishLabel: 'Igual',
  },
]);

type ScientificCalculatorKey = Omit<CalculatorKey, 'action'> & Readonly<{
  action: ScientificCalculatorAction;
}>;

/** Scientific keys shown above the unchanged basic keypad. */
const SCIENTIFIC_KEYS: readonly ScientificCalculatorKey[] = Object.freeze([
  {
    action: {type: 'function', name: 'sin'},
    className: 'lesson-shell2__calculator-key--scientific',
    englishLabel: 'Sine',
    id: 'sin',
    label: 'sin',
    spanishLabel: 'Seno',
  },
  {
    action: {type: 'function', name: 'cos'},
    className: 'lesson-shell2__calculator-key--scientific',
    englishLabel: 'Cosine',
    id: 'cos',
    label: 'cos',
    spanishLabel: 'Coseno',
  },
  {
    action: {type: 'function', name: 'tan'},
    className: 'lesson-shell2__calculator-key--scientific',
    englishLabel: 'Tangent',
    id: 'tan',
    label: 'tan',
    spanishLabel: 'Tangente',
  },
  {
    action: {type: 'constant', name: 'pi'},
    className: 'lesson-shell2__calculator-key--scientific',
    englishLabel: 'Pi',
    id: 'pi',
    label: 'π',
    spanishLabel: 'Pi',
  },
  {
    action: {type: 'function', name: 'asin'},
    className: 'lesson-shell2__calculator-key--scientific',
    englishLabel: 'Inverse sine',
    id: 'asin',
    label: 'sin⁻¹',
    spanishLabel: 'Seno inverso',
  },
  {
    action: {type: 'function', name: 'acos'},
    className: 'lesson-shell2__calculator-key--scientific',
    englishLabel: 'Inverse cosine',
    id: 'acos',
    label: 'cos⁻¹',
    spanishLabel: 'Coseno inverso',
  },
  {
    action: {type: 'function', name: 'atan'},
    className: 'lesson-shell2__calculator-key--scientific',
    englishLabel: 'Inverse tangent',
    id: 'atan',
    label: 'tan⁻¹',
    spanishLabel: 'Tangente inversa',
  },
  {
    action: {type: 'constant', name: 'e'},
    className: 'lesson-shell2__calculator-key--scientific',
    englishLabel: 'Euler’s number e',
    id: 'e',
    label: 'e',
    spanishLabel: 'Número e',
  },
  {
    action: {type: 'postfix', name: 'square'},
    className: 'lesson-shell2__calculator-key--scientific',
    englishLabel: 'Square',
    id: 'square',
    label: 'x²',
    spanishLabel: 'Elevar al cuadrado',
  },
  {
    action: {type: 'postfix', name: 'cube'},
    className: 'lesson-shell2__calculator-key--scientific',
    englishLabel: 'Cube',
    id: 'cube',
    label: 'x³',
    spanishLabel: 'Elevar al cubo',
  },
  {
    action: {type: 'operator', operator: '^'},
    className: 'lesson-shell2__calculator-key--scientific',
    englishLabel: 'Power',
    id: 'power',
    label: 'xʸ',
    spanishLabel: 'Potencia',
  },
  {
    action: {type: 'postfix', name: 'reciprocal'},
    className: 'lesson-shell2__calculator-key--scientific',
    englishLabel: 'Reciprocal',
    id: 'reciprocal',
    label: '1/x',
    spanishLabel: 'Recíproco',
  },
  {
    action: {type: 'function', name: 'sqrt'},
    className: 'lesson-shell2__calculator-key--scientific',
    englishLabel: 'Square root',
    id: 'square-root',
    label: '√',
    spanishLabel: 'Raíz cuadrada',
  },
  {
    action: {type: 'function', name: 'cbrt'},
    className: 'lesson-shell2__calculator-key--scientific',
    englishLabel: 'Cube root',
    id: 'cube-root',
    label: '∛',
    spanishLabel: 'Raíz cúbica',
  },
  {
    action: {type: 'open'},
    className: 'lesson-shell2__calculator-key--scientific',
    englishLabel: 'Open parenthesis',
    id: 'open',
    label: '(',
    spanishLabel: 'Abrir paréntesis',
  },
  {
    action: {type: 'close'},
    className: 'lesson-shell2__calculator-key--scientific',
    englishLabel: 'Close parenthesis',
    id: 'close',
    label: ')',
    spanishLabel: 'Cerrar paréntesis',
  },
  {
    action: {type: 'function', name: 'log'},
    className: 'lesson-shell2__calculator-key--scientific',
    englishLabel: 'Logarithm base 10',
    id: 'log',
    label: 'log',
    spanishLabel: 'Logaritmo de base 10',
  },
  {
    action: {type: 'function', name: 'ln'},
    className: 'lesson-shell2__calculator-key--scientific',
    englishLabel: 'Natural logarithm',
    id: 'ln',
    label: 'ln',
    spanishLabel: 'Logaritmo natural',
  },
  {
    action: {type: 'postfix', name: 'factorial'},
    className: 'lesson-shell2__calculator-key--scientific',
    englishLabel: 'Factorial',
    id: 'factorial',
    label: 'n!',
    spanishLabel: 'Factorial',
  },
  {
    action: {type: 'function', name: 'abs'},
    className: 'lesson-shell2__calculator-key--scientific',
    englishLabel: 'Absolute value',
    id: 'absolute-value',
    label: '|x|',
    spanishLabel: 'Valor absoluto',
  },
]);

function scientificAction(
  action: LegacyCalculatorAction,
): ScientificCalculatorAction | null {
  switch (action.type) {
    case 'clear-entry': return {type: 'clear'};
    case 'percent': return {type: 'postfix', name: 'percent'};
    case 'digit':
    case 'decimal':
    case 'operator':
    case 'equals':
    case 'toggle-sign':
    case 'delete-last':
      return action;
    default: return null;
  }
}

export function LegacyCalculator({
  evidence,
  onRequestClose,
  presentation = 'source-evidence',
  spanish,
}: {
  evidence: LegacyCalculatorEvidence;
  onRequestClose: () => void;
  presentation?: 'modern-support' | 'source-evidence';
  spanish: boolean;
}) {
  const modernSupport = presentation === 'modern-support';
  const [state, setState] = useState(INITIAL_LEGACY_CALCULATOR_STATE);
  const [scientificSelected, setScientificSelected] = useState(false);
  const [scientificState, setScientificState] = useState(
    INITIAL_SCIENTIFIC_CALCULATOR_STATE,
  );
  const scientific = modernSupport && scientificSelected;
  const scientificDisplay = scientificCalculatorDisplay(scientificState);
  const display = scientific ? scientificDisplay.main : state.display;
  const degrees = scientificState.angle === 'deg';
  const displayRef = useRef<HTMLOutputElement>(null);

  // A long expression wraps past the screen; keep its newest digit in view.
  useEffect(() => {
    const output = displayRef.current;
    if (scientific && output) output.scrollTop = output.scrollHeight;
  }, [display, scientific]);

  function dispatchScientific(action: ScientificCalculatorAction) {
    setScientificState((current) => reduceScientificCalculator(current, action));
  }
  function dispatch(action: LegacyCalculatorAction) {
    if (scientific) {
      const mapped = scientificAction(action);
      if (mapped) dispatchScientific(mapped);
      return;
    }
    const reduce = modernSupport ? reduceModernCalculator : reduceLegacyCalculator;
    setState((current) => reduce(current, action));
  }
  function selectMode(nextScientific: boolean) {
    if (nextScientific === scientific) return;
    if (nextScientific) {
      setScientificState(scientificStateFromBasic(state, scientificState.angle));
    } else {
      setState(basicStateFromScientific(scientificState));
    }
    setScientificSelected(nextScientific);
  }
  const sourcePanel = !modernSupport && evidence.panel !== undefined;
  const keys = modernSupport ? MODERN_KEYS : LEGACY_KEYS;

  return <section
    aria-label={spanish ? 'Calculadora HELP Math' : 'HELP Math calculator'}
    className={`lesson-shell2__calculator ${
      sourcePanel ? 'lesson-shell2__calculator--source-panel' : ''
    } ${modernSupport ? 'lesson-shell2__calculator--modern-support' : ''} ${
      scientific ? 'lesson-shell2__calculator--scientific' : ''
    }`}
    data-apple-basic-contract={modernSupport
      ? 'inspired-subset-no-conformance-claim'
      : undefined}
    data-behavior-authority={modernSupport
      ? 'modern-support-only'
      : evidence.behaviorKind}
    data-calculator-mode={modernSupport
      ? (scientific ? 'scientific' : 'basic')
      : undefined}
    data-calculator-presentation={presentation}
    data-ibm-reference-kind={modernSupport
      ? 'rpg-calculation-specification-not-calculator-ui-standard'
      : undefined}
    data-panel-authority={sourcePanel
      ? 'ffdec-static-structural-candidate'
      : 'modern-support-only'}
    data-panel-sha256={evidence.panel?.sha256}
    data-source-animation-id={evidence.sourceAnimationId}
    data-source-swf-sha256={evidence.sourceSwfSha256}
    onKeyDown={(event) => {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        (event.target instanceof HTMLButtonElement &&
          (event.key === 'Enter' || event.key === ' '))
      ) return;
      if (scientific) {
        const scientificKeyAction = scientificCalculatorKeyboardAction(event.key);
        if (!scientificKeyAction) return;
        event.preventDefault();
        dispatchScientific(scientificKeyAction);
        return;
      }
      const action = modernSupport
        ? modernCalculatorKeyboardAction(event.key)
        : legacyCalculatorKeyboardAction(event.key);
      if (!action) return;
      event.preventDefault();
      dispatch(action);
    }}
  >
    {modernSupport
      ? <div
          aria-label={spanish ? 'Tipo de calculadora' : 'Calculator type'}
          className="lesson-shell2__calculator-modes"
          role="group"
        >
          <button
            aria-pressed={!scientific}
            onClick={() => selectMode(false)}
            type="button"
          >
            {spanish ? 'Básica' : 'Basic'}
          </button>
          <button
            aria-pressed={scientific}
            onClick={() => selectMode(true)}
            type="button"
          >
            {spanish ? 'Científica' : 'Scientific'}
          </button>
        </div>
      : <p className="lesson-shell2__calculator-boundary">
          {evidence.behaviorKind === 'ffdec-actionscript-static-candidate'
            ? (spanish
                ? 'Candidato funcional derivado del ActionScript estático del shell; los casos límite aún requieren ejecución original.'
                : 'Functional candidate derived from the shell’s static ActionScript; edge cases still require original-runtime validation.')
            : (spanish
                ? 'Calculadora moderna de apoyo; no se presenta como comportamiento Flash recuperado.'
                : 'Modern support calculator; it is not presented as recovered Flash behavior.')}
        </p>}
    <div
      aria-label={spanish
        ? `Teclado: números, punto, operadores, porcentaje${
            scientific ? ', paréntesis, potencia, factorial' : ''
          }${
            modernSupport ? ', Retroceso' : ''
          } e Intro`
        : `Keyboard: numbers, decimal, operators, percent${
            scientific ? ', parentheses, power, factorial' : ''
          }${
            modernSupport ? ', Backspace' : ''
          }, and Enter`}
      className="lesson-shell2__calculator-frame"
      role="group"
      tabIndex={0}
    >
      {sourcePanel && evidence.panel
        ? <>
            {/* This exact PNG is a source-static structural candidate. Live
                display text and hit targets are separate modern DOM layers. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt=""
              aria-hidden="true"
              className="lesson-shell2__calculator-source-image"
              height={evidence.panel.height}
              src={evidence.panel.asset}
              width={evidence.panel.width}
            />
            <button
              aria-label={spanish ? 'Cerrar calculadora' : 'Close calculator'}
              className="lesson-shell2__calculator-close"
              onClick={onRequestClose}
              type="button"
            />
          </>
        : null}
      <div className="lesson-shell2__calculator-screen">
        {modernSupport
          ? <button
              aria-label={scientific
                ? (spanish ? 'Borrar lo último' : 'Delete last entry')
                : (spanish ? 'Borrar el último dígito' : 'Delete last digit')}
              className="lesson-shell2__calculator-delete"
              onClick={() => dispatch({type: 'delete-last'})}
              type="button"
            >
              <span aria-hidden="true">⌫</span>
            </button>
          : null}
        {scientific
          ? <>
              <button
                aria-label={degrees
                  ? (spanish
                      ? 'Ángulos en grados. Cambiar a radianes'
                      : 'Angles in degrees. Change to radians')
                  : (spanish
                      ? 'Ángulos en radianes. Cambiar a grados'
                      : 'Angles in radians. Change to degrees')}
                className="lesson-shell2__calculator-angle"
                onClick={() => dispatchScientific({type: 'toggle-angle'})}
                type="button"
              >
                {degrees ? 'DEG' : 'RAD'}
              </button>
              <p
                className="lesson-shell2__calculator-expression"
                title={scientificDisplay.expression}
              >
                {scientificDisplay.expression}
              </p>
            </>
          : null}
        <output
          aria-atomic="true"
          aria-label={spanish ? 'Pantalla de la calculadora' : 'Calculator display'}
          aria-live="polite"
          className="lesson-shell2__calculator-display"
          ref={displayRef}
          title={display}
        >
          {display}
        </output>
      </div>
      <div
        aria-label={spanish ? 'Teclas de la calculadora' : 'Calculator keys'}
        className="lesson-shell2__calculator-keys"
        role="group"
      >
        {scientific
          ? SCIENTIFIC_KEYS.map((key) => <button
              aria-label={spanish ? key.spanishLabel : key.englishLabel}
              className={key.className}
              data-key-label={key.label}
              key={key.id}
              onClick={() => dispatchScientific(key.action)}
              type="button"
            >
              <span>{key.label}</span>
            </button>)
          : null}
        {keys.map((key) =>
          {
            const sourceBounds = sourcePanel
              ? G4_L3_LEGACY_CALCULATOR_KEY_BOUNDS[
                  key.label as LegacyCalculatorSourceKey
                ]
              : undefined;
            const allClear = modernSupport && key.id === 'clear' &&
              (scientific || state.allClearAvailable);
            const label = modernSupport && key.id === 'clear'
              ? (allClear ? 'AC' : 'C')
              : key.label;
            const action = modernSupport && key.id === 'clear'
              ? (allClear
                  ? {type: 'clear-entry'} as const
                  : {type: 'clear-display'} as const)
              : key.action;
            const englishLabel = modernSupport && key.id === 'clear'
              ? (allClear ? 'All clear' : 'Clear current entry')
              : key.englishLabel;
            const spanishLabel = modernSupport && key.id === 'clear'
              ? (allClear ? 'Borrar todo' : 'Borrar entrada actual')
              : key.spanishLabel;
            return <button
              aria-label={spanish ? spanishLabel : englishLabel}
              className={key.className}
              data-key-label={label}
              data-source-height={sourceBounds?.height}
              data-source-width={sourceBounds?.width}
              data-source-x={sourceBounds?.x}
              data-source-y={sourceBounds?.y}
              key={key.id}
              onClick={() => dispatch(action)}
              style={sourceBounds
                ? {
                    height: `${(sourceBounds.height / 488) * 100}%`,
                    left: `${(sourceBounds.x / 363) * 100}%`,
                    top: `${(sourceBounds.y / 488) * 100}%`,
                    width: `${(sourceBounds.width / 363) * 100}%`,
                  }
                : undefined}
              type="button"
            >
              <span>{label}</span>
            </button>;
          }
        )}
      </div>
    </div>
    {modernSupport
      ? null
      : <>
          <p className="lesson-shell2__calculator-memory" aria-live="polite">
            {spanish ? 'Memoria' : 'Memory'}: {String(state.memory)}
          </p>
          <small>
            {spanish
              ? 'El teclado es una mejora accesible de HELP Math 2.0; no es evidencia de paridad del teclado Flash.'
              : 'Keyboard input is a HELP Math 2.0 accessibility enhancement, not evidence of Flash keyboard parity.'}
          </small>
        </>}
  </section>;
}
