import assert from 'node:assert/strict';
import test from 'node:test';

import {
  INITIAL_LEGACY_CALCULATOR_STATE,
  reduceModernCalculator,
  type LegacyCalculatorAction,
} from '../lib/legacy-calculator';
import {
  INITIAL_SCIENTIFIC_CALCULATOR_STATE,
  basicStateFromScientific,
  reduceScientificCalculator,
  scientificCalculatorDisplay,
  scientificCalculatorKeyboardAction,
  scientificStateFromBasic,
  type ScientificCalculatorAction,
  type ScientificCalculatorState,
} from '../lib/scientific-calculator';

const NAMED: Readonly<Record<string, ScientificCalculatorAction>> = {
  pi: {type: 'constant', name: 'pi'},
  e: {type: 'constant', name: 'e'},
  sq: {type: 'postfix', name: 'square'},
  cube: {type: 'postfix', name: 'cube'},
  inv: {type: 'postfix', name: 'reciprocal'},
  neg: {type: 'toggle-sign'},
  angle: {type: 'toggle-angle'},
  del: {type: 'delete-last'},
  ac: {type: 'clear'},
  ...Object.fromEntries((['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sqrt',
    'cbrt', 'log', 'ln', 'abs'] as const).map((name) =>
    [name, {type: 'function', name} as const])),
};

/** Space-separated names; anything else is typed character by character. */
function press(keys: string, start: ScientificCalculatorState =
  INITIAL_SCIENTIFIC_CALCULATOR_STATE): ScientificCalculatorState {
  const actions = keys.split(' ').flatMap((word) => NAMED[word] ??
    [...word].map((key) => {
      const action = scientificCalculatorKeyboardAction(key);
      assert.ok(action, `unknown key ${key}`);
      return action;
    }));
  return actions.reduce(reduceScientificCalculator, start);
}
const shown = (keys: string) => scientificCalculatorDisplay(press(keys)).main;

function check(cases: Readonly<Record<string, string>>) {
  for (const [keys, expected] of Object.entries(cases)) {
    assert.equal(shown(keys), expected, keys);
  }
}

test('trigonometry is exact at the classroom angles in degrees', () => {
  check({
    'sin 30)=': '0.5', 'cos 60)=': '0.5', 'tan 45)=': '1',
    'sin 180)=': '0', 'cos 90)=': '0', 'tan 180)=': '0',
    'tan 90)=': 'Error', 'tan 270)=': 'Error',
    'asin 0.5)=': '30', 'acos 0.5)=': '60', 'atan 1)=': '45',
    'asin 2)=': 'Error', 'sin 30=': '0.5',
  });
});

test('radians are available and recalculate a finished answer', () => {
  check({
    'angle sin pi )=': '0', 'angle cos pi )=': '−1',
    'angle sin pi /6)=': '0.5', 'angle tan pi /2)=': 'Error',
    'angle atan 1)*4=': '3.14159265359',
    'sin pi )= angle': '0',
  });
});

test('expressions follow the order of operations', () => {
  check({
    '2+3*4=': '14', '(2+3)*4=': '20', '2^3^2=': '512',
    '-3 sq =': '−9', '(-3) sq =': '9', '2^-1=': '0.5', '6*-2=': '−12',
    '2 pi =': '6.28318530718', '2(3+4)=': '14', '(1+2)(3+4)=': '21',
    '0.1+0.2-0.3=': '0', '200+10%=': '220', '200*10%=': '20',
  });
});

test('a percentage with a changed sign is still relative', () => {
  check({
    '100+10 neg %=': '90', '100-10 neg %=': '110',
    '100+10% neg =': '90', '100-10%=': '90',
    '100+2*-10%=': '99.8',
  });
});

test('powers, roots, logarithms and the other functions', () => {
  check({
    '5 sq =': '25', '2 cube =': '8', '4 inv =': '0.25', '5!=': '120',
    'sqrt 9+16)=': '5', 'cbrt 27)=': '3', 'cbrt -8)=': '−2',
    'log 1000)=': '3', 'ln e )=': '1', 'abs 3-8)=': '5',
    'sqrt -4)=': 'Error', 'log 0)=': 'Error', '1/0=': 'Error',
    '1/(1/0)=': 'Error', '2.5!=': 'Error', '0^0=': 'Error',
    // Factorial uses the shown number, not its hidden binary noise.
    '(.1+.2)*10=!=': '6', '10* sin 30)=!=': '120', '((.1+.2)*10)!=': '6',
    '170.5!=': 'Error', '171!=': 'Error', '-3=!=': 'Error',
    '(1/0)^0=': 'Error', '(0/0)^0=': 'Error', '2^(1/0)=': 'Error',
  });
});

test('editing keeps the expression well formed', () => {
  check({
    '5+*3': '5 × 3', '5*-+3': '5 + 3', '*3': '0 × 3', '-3': '−3',
    '007': '7', '.5': '0.5', '1.2.3': '1.23', '5)': '5', '(+5': '(5',
    '!': '0', '12 neg': '−12', '12 neg neg': '12', '5-3 neg': '5 − −3',
    'sin 30) neg': '−sin(30)', '2 pi neg =': '−6.28318530718',
    'sin del': '0', '12+ del': '12', '5+=': 'Error', '5+= del 3=': '8',
    '12= ac': '0',
  });
});

test('± toggles a minus-key negative back to positive', () => {
  check({
    '-5 neg': '5', '-5 neg neg': '−5', '-5 neg =': '5',
    'sin -5 neg': 'sin(5', 'sin -5 neg )=': '0.0871557427477',
    '5*-3 neg': '5 × 3', '5*-3 neg =': '15',
    '(-5 neg': '(5', '-5 sq neg': '5²',
  });
});

test('an answer can be continued, and a new number starts again', () => {
  check({
    '1/3=*3=': '1', '2-5= sq =': '9', '2+3=7': '7', '2+3= sin': 'sin(',
    '1/0=+': 'Error', '1/0=4': '4', '2+3= neg': '(−5)',
  });
  assert.deepEqual(scientificCalculatorDisplay(press('2+3=')),
    {expression: '2 + 3 =', main: '5'});
});

test('switching mode carries the number and a pending operation across', () => {
  const basic = (actions: readonly LegacyCalculatorAction[]) =>
    actions.reduce(reduceModernCalculator, INITIAL_LEGACY_CALCULATOR_STATE);
  const eight = {type: 'digit', digit: '8'} as const;
  const plus = {type: 'operator', operator: '+'} as const;

  assert.equal(scientificCalculatorDisplay(press('cube =',
    scientificStateFromBasic(basic([eight]), 'deg'))).main, '512');
  assert.equal(scientificCalculatorDisplay(press('2=',
    scientificStateFromBasic(basic([eight, plus]), 'deg'))).main, '10');
  assert.equal(scientificCalculatorDisplay(press('=',
    scientificStateFromBasic(basic([eight, plus, eight]), 'rad'))).main, '16');

  const back = basicStateFromScientific(press('sin 30)='));
  assert.equal(back.display, '0.5');
  assert.equal([plus, eight, {type: 'equals'} as const]
    .reduce(reduceModernCalculator, back).display, '8.5');
  assert.equal(reduceModernCalculator(back, eight).display, '8');
  assert.equal(basicStateFromScientific(press('5+')).display, '0');
});
