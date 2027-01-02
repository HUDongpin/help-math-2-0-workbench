import {
  INITIAL_LEGACY_CALCULATOR_STATE,
  modernCalculatorKeyboardAction,
  type LegacyCalculatorState,
} from './legacy-calculator';

/**
 * Scientific mode of the modern support calculator.
 *
 * Unlike the basic mode, which applies each operator immediately, this mode
 * keeps the whole expression, then evaluates it with the usual order of
 * operations. All functions here are pure.
 */
export type ScientificFunction =
  | 'sin' | 'cos' | 'tan' | 'asin' | 'acos' | 'atan'
  | 'sqrt' | 'cbrt' | 'log' | 'ln' | 'abs';
export type ScientificOperator = '+' | '-' | '*' | '/' | '^';
export type ScientificPostfix = 'square' | 'cube' | 'reciprocal' | 'factorial' | 'percent';
export type ScientificConstant = 'pi' | 'e';
export type AngleUnit = 'deg' | 'rad';

type Token =
  | Readonly<{kind: 'char'; char: string}>
  | Readonly<{kind: 'value'; value: number}>
  | Readonly<{kind: 'constant'; name: ScientificConstant}>
  | Readonly<{kind: 'operator'; operator: ScientificOperator}>
  | Readonly<{kind: 'negate'}>
  /** An opening parenthesis, with the function it belongs to, if any. */
  | Readonly<{kind: 'open'; name: ScientificFunction | null}>
  | Readonly<{kind: 'close'}>
  | Readonly<{kind: 'postfix'; name: ScientificPostfix}>;

export interface ScientificCalculatorState {
  readonly angle: AngleUnit;
  /** null while typing; NaN when the expression has no real answer. */
  readonly result: number | null;
  readonly tokens: readonly Token[];
}

export type ScientificCalculatorAction =
  | Readonly<{type: 'digit'; digit: string}>
  | Readonly<{type: 'decimal'}>
  | Readonly<{type: 'constant'; name: ScientificConstant}>
  | Readonly<{type: 'operator'; operator: ScientificOperator}>
  | Readonly<{type: 'function'; name: ScientificFunction}>
  | Readonly<{type: 'postfix'; name: ScientificPostfix}>
  | Readonly<{type: 'open'}>
  | Readonly<{type: 'close'}>
  | Readonly<{type: 'toggle-sign'}>
  | Readonly<{type: 'toggle-angle'}>
  | Readonly<{type: 'equals'}>
  | Readonly<{type: 'delete-last'}>
  | Readonly<{type: 'clear'}>;

export const INITIAL_SCIENTIFIC_CALCULATOR_STATE: ScientificCalculatorState =
  Object.freeze({angle: 'deg', result: null, tokens: []});

const FUNCTION_TEXT: Readonly<Record<ScientificFunction, string>> = {
  sin: 'sin', cos: 'cos', tan: 'tan',
  asin: 'sin⁻¹', acos: 'cos⁻¹', atan: 'tan⁻¹',
  sqrt: '√', cbrt: '∛', log: 'log', ln: 'ln', abs: 'abs',
};
const POSTFIX_TEXT: Readonly<Record<ScientificPostfix, string>> = {
  square: '²', cube: '³', reciprocal: '⁻¹', factorial: '!', percent: '%',
};
const OPERATOR_TEXT: Readonly<Record<ScientificOperator, string>> = {
  '+': ' + ', '-': ' − ', '*': ' × ', '/': ' ÷ ', '^': '^',
};

function roundForDisplay(value: number): number {
  const rounded = Number(value.toPrecision(12));
  return Object.is(rounded, -0) ? 0 : rounded;
}

function numberText(value: number): string {
  if (!Number.isFinite(value)) return 'Error';
  return String(roundForDisplay(value))
    .replace(/e\+?(-?\d+)$/, ' × 10^$1')
    .replaceAll('-', '−');
}

function endsOperand(token: Token | undefined): boolean {
  return token !== undefined && (
    token.kind === 'char' || token.kind === 'value' ||
    token.kind === 'constant' || token.kind === 'close' ||
    token.kind === 'postfix'
  );
}

function expressionText(tokens: readonly Token[]): string {
  return tokens.map((token, index) => {
    switch (token.kind) {
      case 'char': return token.char;
      case 'value': {
        const text = numberText(token.value);
        return /[−×]/.test(text) ? `(${text})` : text;
      }
      case 'constant': return token.name === 'pi' ? 'π' : 'e';
      case 'negate': return '−';
      case 'open': return `${token.name ? FUNCTION_TEXT[token.name] : ''}(`;
      case 'close': return ')';
      case 'postfix': return POSTFIX_TEXT[token.name];
      case 'operator':
        return token.operator === '-' && !endsOperand(tokens[index - 1])
          ? '−'
          : OPERATOR_TEXT[token.operator];
    }
  }).join('');
}

export function scientificCalculatorDisplay(
  state: ScientificCalculatorState,
): Readonly<{expression: string; main: string}> {
  const text = expressionText(state.tokens);
  return state.result === null
    ? {expression: '', main: text || '0'}
    : {expression: text ? `${text} =` : '', main: numberText(state.result)};
}

function add(left: number, right: number): number {
  const sum = left + right;
  // Cancel binary noise, so 0.1 + 0.2 − 0.3 is 0.
  return Math.abs(sum) < 1e-15 * Math.max(Math.abs(left), Math.abs(right))
    ? 0
    : sum;
}

function sine(x: number, angle: AngleUnit): number {
  if (angle === 'deg') {
    return x % 180 === 0 ? 0 : Math.sin((x % 360) * Math.PI / 180);
  }
  const value = Math.sin(x);
  // sin π is exactly 0, but π itself is rounded.
  return Math.abs(x) > 1 && Math.abs(value) < 1e-15 ? 0 : value;
}

function cosine(x: number, angle: AngleUnit): number {
  if (angle === 'deg') {
    return Math.abs(x % 180) === 90 ? 0 : Math.cos((x % 360) * Math.PI / 180);
  }
  const value = Math.cos(x);
  return Math.abs(value) < 1e-15 ? 0 : value;
}

function applyFunction(
  name: ScientificFunction | null,
  x: number,
  angle: AngleUnit,
): number {
  const fromRadians = angle === 'deg' ? 180 / Math.PI : 1;
  switch (name) {
    case null: return x;
    case 'sin': return sine(x, angle);
    case 'cos': return cosine(x, angle);
    // Division by an exact 0 makes tan 90° an error, as it should be.
    case 'tan': return sine(x, angle) / cosine(x, angle);
    case 'asin': return Math.asin(x) * fromRadians;
    case 'acos': return Math.acos(x) * fromRadians;
    case 'atan': return Math.atan(x) * fromRadians;
    case 'sqrt': return Math.sqrt(x);
    case 'cbrt': return Math.cbrt(x);
    case 'log': return Math.log10(x);
    case 'ln': return Math.log(x);
    case 'abs': return Math.abs(x);
  }
}

function factorial(value: number): number {
  // Use the number the learner sees: (0.1 + 0.2) × 10 is shown as 3, but is
  // stored with binary noise.
  const x = roundForDisplay(value);
  if (!Number.isInteger(x) || x < 0 || x > 170) return Number.NaN;
  let product = 1;
  for (let factor = 2; factor <= x; factor += 1) product *= factor;
  return product;
}

function applyPostfix(name: ScientificPostfix, x: number): number {
  switch (name) {
    case 'square': return x ** 2;
    case 'cube': return x ** 3;
    case 'reciprocal': return 1 / x;
    case 'factorial': return factorial(x);
    case 'percent': return x / 100;
  }
}

/** Returns NaN for an incomplete expression or one with no real answer. */
function evaluate(tokens: readonly Token[], angle: AngleUnit): number {
  let position = 0;

  // An infinite step (1 ÷ 0) must not turn back into a number later on.
  const real = (value: number) => Number.isFinite(value) ? value : Number.NaN;

  function primary(): number {
    const token = tokens[position];
    if (token?.kind === 'char') {
      let text = '';
      for (let next = tokens[position]; next?.kind === 'char';
        next = tokens[position]) {
        text += next.char;
        position += 1;
      }
      return Number(text);
    }
    position += 1;
    if (token?.kind === 'value') return token.value;
    if (token?.kind === 'constant') return token.name === 'pi' ? Math.PI : Math.E;
    if (token?.kind === 'open') {
      const inside = sum();
      // Parentheses still open at the end close themselves.
      if (tokens[position]?.kind === 'close') position += 1;
      return real(applyFunction(token.name, inside, angle));
    }
    return Number.NaN;
  }

  function power(): number {
    let base = primary();
    for (let next = tokens[position]; next?.kind === 'postfix';
      next = tokens[position]) {
      base = real(applyPostfix(next.name, base));
      position += 1;
    }
    const next = tokens[position];
    if (next?.kind !== 'operator' || next.operator !== '^') return base;
    position += 1;
    const exponent = signed();
    // In JavaScript NaN ** 0 is 1, which would hide an earlier error.
    if (!Number.isFinite(base) || !Number.isFinite(exponent) ||
        (base === 0 && exponent === 0)) return Number.NaN;
    return real(base ** exponent);
  }

  function signed(): number {
    const token = tokens[position];
    if (token?.kind === 'negate' ||
        (token?.kind === 'operator' && token.operator === '-')) {
      position += 1;
      return -signed();
    }
    return power();
  }

  function product(): number {
    let value = signed();
    for (;;) {
      const token = tokens[position];
      if (token?.kind === 'operator' &&
          (token.operator === '*' || token.operator === '/')) {
        position += 1;
        const right = signed();
        value = real(token.operator === '*' ? value * right : value / right);
      } else if (token?.kind === 'char' || token?.kind === 'value' ||
          token?.kind === 'constant' || token?.kind === 'open') {
        // 2π, 3(4 + 1) and 2sin(30) multiply.
        value = real(value * power());
      } else {
        return value;
      }
    }
  }

  function sum(): number {
    let value = product();
    for (;;) {
      const token = tokens[position];
      if (token?.kind !== 'operator' ||
          (token.operator !== '+' && token.operator !== '-')) return value;
      position += 1;
      const sign = tokens[position];
      const start = sign?.kind === 'negate' ||
        (sign?.kind === 'operator' && sign.operator === '-')
        ? position + 1
        : position;
      let right = product();
      const last = tokens[position - 1];
      // As in basic mode, 200 + 10% adds 10% of 200, and 200 + −10% takes it off.
      if (last?.kind === 'postfix' && last.name === 'percent' &&
          tokens.slice(start, position - 1).every(({kind}) =>
            kind === 'char' || kind === 'value')) right *= value;
      value = real(add(value, token.operator === '+' ? right : -right));
    }
  }

  const value = sum();
  return position === tokens.length ? value : Number.NaN;
}

/** Index where the operand at the end of the expression begins. */
function lastOperandStart(tokens: readonly Token[]): number {
  let index = tokens.length;
  while (endsOperand(tokens[index - 1])) {
    while (tokens[index - 1]?.kind === 'postfix') index -= 1;
    if (tokens[index - 1]?.kind === 'close') {
      let depth = 0;
      do {
        index -= 1;
        const token = tokens[index];
        if (token?.kind === 'close') depth += 1;
        if (token?.kind === 'open') depth -= 1;
      } while (depth > 0 && index > 0);
    } else {
      index -= 1;
    }
  }
  return index;
}

function withOperator(
  tokens: readonly Token[],
  operator: ScientificOperator,
): readonly Token[] {
  const token: Token = {kind: 'operator', operator};
  const last = tokens.at(-1);
  if (endsOperand(last)) return [...tokens, token];
  if (operator === '-' && (last === undefined || last.kind === 'open' ||
      (last.kind === 'operator' && last.operator !== '+' &&
        last.operator !== '-'))) return [...tokens, token];
  // A second operator replaces the one waiting for a number.
  let end = tokens.length;
  while (tokens[end - 1]?.kind === 'operator' ||
      tokens[end - 1]?.kind === 'negate') end -= 1;
  const kept = tokens.slice(0, end);
  if (endsOperand(kept.at(-1))) return [...kept, token];
  if (operator === '-') return [...kept, token];
  return kept.length === 0 ? [{kind: 'char', char: '0'}, token] : tokens;
}

function withDigit(tokens: readonly Token[], char: string): readonly Token[] {
  const base = tokens.at(-1)?.kind === 'value' ? tokens.slice(0, -1) : tokens;
  let start = base.length;
  while (base[start - 1]?.kind === 'char') start -= 1;
  const entry = base.slice(start).map((token) =>
    token.kind === 'char' ? token.char : '').join('');
  if (char === '.') {
    if (entry.includes('.')) return tokens;
    return entry === ''
      ? [...base, {kind: 'char', char: '0'}, {kind: 'char', char}]
      : [...base, {kind: 'char', char}];
  }
  return [...(entry === '0' ? base.slice(0, -1) : base), {kind: 'char', char}];
}

export function reduceScientificCalculator(
  state: ScientificCalculatorState,
  action: ScientificCalculatorAction,
): ScientificCalculatorState {
  const edit = (tokens: readonly Token[]): ScientificCalculatorState =>
    tokens === state.tokens && state.result === null
      ? state
      : {...state, result: null, tokens};
  // After "=", a number or function starts again; an operator continues.
  const fresh = state.result === null ? state.tokens : [];
  const continued: readonly Token[] = state.result === null
    ? state.tokens
    : [{kind: 'value', value: state.result}];
  const failed = state.result !== null && !Number.isFinite(state.result);

  switch (action.type) {
    case 'clear':
      return {...INITIAL_SCIENTIFIC_CALCULATOR_STATE, angle: state.angle};
    case 'delete-last':
      // After "=" (or an error), go back to the expression to correct it.
      return state.result === null
        ? edit(state.tokens.slice(0, -1))
        : edit(state.tokens);
    case 'toggle-angle': {
      const angle = state.angle === 'deg' ? 'rad' : 'deg';
      return {
        ...state,
        angle,
        result: state.result === null || state.tokens.length === 0
          ? state.result
          : evaluate(state.tokens, angle),
      };
    }
    case 'equals':
      return state.result !== null || state.tokens.length === 0
        ? state
        : {...state, result: evaluate(state.tokens, state.angle)};
    case 'digit':
      return /^[0-9]$/.test(action.digit)
        ? edit(withDigit(fresh, action.digit))
        : state;
    case 'decimal':
      return edit(withDigit(fresh, '.'));
    case 'constant':
      return edit([...fresh, {kind: 'constant', name: action.name}]);
    case 'function':
      return edit([...fresh, {kind: 'open', name: action.name}]);
    case 'open':
      return edit([...fresh, {kind: 'open', name: null}]);
    case 'close': {
      if (state.result !== null || !endsOperand(state.tokens.at(-1))) return state;
      const depth = state.tokens.reduce((count, {kind}) =>
        count + (kind === 'open' ? 1 : kind === 'close' ? -1 : 0), 0);
      return depth > 0 ? edit([...state.tokens, {kind: 'close'}]) : state;
    }
    case 'operator':
      return failed ? state : edit(withOperator(continued, action.operator));
    case 'postfix':
      return failed || !endsOperand(continued.at(-1))
        ? state
        : edit([...continued, {kind: 'postfix', name: action.name}]);
    case 'toggle-sign': {
      if (failed) return state;
      const last = continued.at(-1);
      if (last?.kind === 'value') {
        return edit([...continued.slice(0, -1), {kind: 'value', value: -last.value}]);
      }
      const start = lastOperandStart(continued);
      const sign = continued[start - 1];
      // A typed minus is stored as a unary '-' operator, not a negate token.
      const alreadyNegative = sign?.kind === 'negate' ||
        (sign?.kind === 'operator' && sign.operator === '-' &&
          !endsOperand(continued[start - 2]));
      return edit(alreadyNegative
        ? [...continued.slice(0, start - 1), ...continued.slice(start)]
        : [...continued.slice(0, start), {kind: 'negate'}, ...continued.slice(start)]);
    }
  }
}

/** Carries the basic calculation, including a pending operator, across. */
export function scientificStateFromBasic(
  basic: LegacyCalculatorState,
  angle: AngleUnit,
): ScientificCalculatorState {
  const empty = {...INITIAL_SCIENTIFIC_CALCULATOR_STATE, angle};
  const shown = Number(basic.display);
  if (!Number.isFinite(shown)) return empty;
  if (basic.operator !== '' && basic.operator !== '=') {
    const tokens: Token[] = [
      {kind: 'value', value: Number(basic.operand1 ?? 0)},
      {kind: 'operator', operator: basic.operator},
    ];
    if (!basic.replacePendingOperator) tokens.push({kind: 'value', value: shown});
    return {...empty, tokens};
  }
  return shown === 0 ? empty : {...empty, result: shown};
}

/** Carries the scientific answer across; an unfinished expression becomes 0. */
export function basicStateFromScientific(
  scientific: ScientificCalculatorState,
): LegacyCalculatorState {
  const value = scientific.result ?? evaluate(scientific.tokens, scientific.angle);
  if (!Number.isFinite(value) || value === 0) return INITIAL_LEGACY_CALCULATOR_STATE;
  return {
    ...INITIAL_LEGACY_CALCULATOR_STATE,
    allClearAvailable: false,
    clearOnNextDigit: true,
    display: String(roundForDisplay(value)),
  };
}

export function scientificCalculatorKeyboardAction(
  key: string,
): ScientificCalculatorAction | null {
  if (key === '(') return {type: 'open'};
  if (key === ')') return {type: 'close'};
  if (key === '^') return {type: 'operator', operator: '^'};
  if (key === '!') return {type: 'postfix', name: 'factorial'};
  if (key === '%') return {type: 'postfix', name: 'percent'};
  const action = modernCalculatorKeyboardAction(key);
  switch (action?.type) {
    case 'digit':
    case 'decimal':
    case 'operator':
    case 'equals':
    case 'delete-last':
      return action;
    default:
      return null;
  }
}
