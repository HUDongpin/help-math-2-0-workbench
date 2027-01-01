import assert from 'node:assert/strict';
import test from 'node:test';

import {
  answerText, isStory, nextProblem, PRACTICE_GRADES, practiceGradeFor, practiceSet, problemTitle, type BankProblem,
} from '../lib/practice-bank';
import {spokenMath} from '../lib/spoken-math';
import {dailyProblem} from '../lib/student-practice';

const bank = PRACTICE_GRADES.flatMap(grade => practiceSet(grade).filter((problem): problem is BankProblem => !isStory(problem)));
/** Numbers in reading order: 48,352 is one number, and so is 2.4. */
const read = (text: string) => (text.replace(/(\d),(?=\d{3})/gu, '$1').match(/\d+(?:\.\d+)?/gu) ?? []).map(Number);
const numbers = (text: string) => [...new Set(read(text))].sort((a, b) => a - b);

/** Works out each answer again, from the English question alone. */
const solve: Record<string, (n: number[], text: string) => number> = {
  'equal-groups': ([rows, seats]) => rows! * seats!,
  'add-regroup': ([x, y]) => x! + y!,
  'subtract-regroup': ([x, y]) => x! - y!,
  'place-value': ([number, digit]) => digit! * 10 ** (String(number).length - 1 - String(number).indexOf(String(digit))),
  perimeter: ([w, h]) => w! + h! + w! + h!,
  area: ([w, h]) => w! * h!,
  'multiply-two-digits': ([boxes, pencils]) => boxes! * pencils!,
  powers: ([base], text) => base! ** ('⁰¹²³⁴⁵'.indexOf(text.match(/[²³⁴⁵]/u)![0])),
  'prime-factors': ([total, p, q]) => total! / p! / q!,
  colder: ([start, fall]) => -start! - fall!,
  'distance-across-zero': ([down, up]) => up! - -down!,
  'percent-of': ([total, percent]) => total! * percent! / 100,
  'two-step-equation': ([a, b, total]) => (total! - b!) / a!,
  mean: ([a, b, c]) => (a! + b! + c!) / 3,
  'triangle-angle': ([a, b]) => 180 - (a! + b!),
  'angle-parts': ([whole, part]) => whole! - part!,
  'add-fractions': ([a, b, c, d, same]) => Math.round((a! / b! + c! / d!) * same!),
  'add-decimals': ([x, y]) => Math.round((x! + y!) * 100) / 100,
  volume: ([length, width, height]) => length! * width! * height!,
};

test('every answer is right and appears once among three choices', () => {
  assert.equal(bank.length, (4 + 4 + 4 + 8) * 12);
  assert.equal(new Set(bank.map(({id}) => id)).size, bank.length);
  for (const problem of bank) {
    const {answer, choices, id, picture, prompt, skill} = problem;
    const expected = skill === 'coordinate-point'
      ? (assert.equal(picture?.kind, 'point'), (picture as {x: number}).x)
      : solve[skill]!(read(prompt[0]), prompt[0]);
    assert.equal(answer, expected, id);
    assert.ok(choices.every(choice => skill === 'add-decimals' ? choice > 0 : Number.isInteger(choice)), id);
    assert.equal(new Set(choices).size, 3, id);
    assert.ok(choices.includes(answer), id);
  }
  for (const place of [0, 1, 2]) {
    assert.ok(bank.filter(({answer, choices}) => choices[place] === answer).length >= bank.length / 4);
  }
});

test('both languages use the same numbers, and every worked line is true', () => {
  for (const {answer, explanation, hint, id, picture, prompt, title} of bank) {
    for (const [en, es] of [title, prompt, hint, explanation, ...(picture ? [picture.alt] : [])]) {
      assert.ok(en.trim() && es.trim() && en !== es, id);
      assert.deepEqual(numbers(es), numbers(en), id);
      assert.doesNotMatch(en + es, /undefined|NaN/, id);
    }
    for (const text of explanation) {
      const lines = text.replace(/(\d),(?=\d{3})/gu, '$1')
        .match(/−?\d[\d.]*(?: [×÷+−] \d[\d.]*)+ = −?\d+(?:\.\d+)?/gu) ?? [];
      assert.ok(lines.length > 0 || id.startsWith('coordinate'), id);
      for (const line of lines) {
        const [left, right] = line.split(' = ') as [string, string];
        const [first, ...rest] = left.split(' ');
        let total = Number(first!.replace('−', '-'));
        let product = total;
        let sum = 0;
        for (let i = 0; i < rest.length; i += 2) {
          const value = Number(rest[i + 1]);
          if (rest[i] === '×') product *= value;
          else if (rest[i] === '÷') product /= value;
          else {
            sum += product;
            product = rest[i] === '+' ? value : -value;
          }
        }
        total = sum + product;
        assert.ok(Math.abs(total - Number(right.replace('−', '-'))) < 1e-9, `${id}: ${line}`);
      }
      if (lines.length) assert.match(text, new RegExp(`${answer.toLocaleString('en-US').replace('-', '−')}\\D*$`, 'u'), id);
    }
  }
});

test('pictures show the numbers in the question', () => {
  for (const {id, picture, prompt} of bank) {
    if (!picture) continue;
    const shown = picture.kind === 'array' ? [picture.rows, picture.columns]
      : picture.kind === 'rectangle' ? [picture.width, picture.height]
        : picture.kind === 'angle' ? [picture.whole, picture.part] : [picture.y];
    assert.deepEqual([...new Set(shown)].sort((a, b) => a - b), numbers(prompt[0]), id);
  }
});

test('each grade has many days of daily problems, and the skill changes each day', () => {
  for (const grade of PRACTICE_GRADES) {
    const set = practiceSet(grade);
    assert.ok(set.length >= 48);
    for (const [index, problem] of set.entries()) {
      assert.equal(dailyProblem(index, set), problem);
      assert.notEqual(dailyProblem(index + 1, set).skill, problem.skill);
      const same = nextProblem(set, problem, true);
      const other = nextProblem(set, problem, false);
      assert.equal(same.skill, problem.skill);
      assert.notEqual(same, problem);
      assert.notEqual(other.skill, problem.skill);
      assert.ok(problemTitle(problem)[0]);
    }
  }
});

test('practice follows the grade of the open lesson', () => {
  assert.deepEqual(['3-2', '4-3', '5-13', 'alg001-4', undefined].map(practiceGradeFor), [3, 4, 5, 6, 4]);
});

test('each grade practices its own topics', () => {
  const skills = (grade: 3 | 4 | 5 | 6) =>
    [...new Set(practiceSet(grade).filter(problem => !isStory(problem)).map(({skill}) => skill))];
  assert.deepEqual(skills(3), ['equal-groups', 'add-regroup', 'subtract-regroup', 'place-value']);
  assert.deepEqual(skills(4), ['perimeter', 'area', 'multiply-two-digits', 'angle-parts']);
  assert.deepEqual(skills(5), ['coordinate-point', 'add-fractions', 'add-decimals', 'volume']);
  // Powers, prime factors and negative numbers start in Grade 6 in Common Core or TEKS.
  assert.deepEqual(skills(6), ['powers', 'prime-factors', 'colder', 'distance-across-zero',
    'percent-of', 'two-step-equation', 'mean', 'triangle-angle']);
});

test('answers and read-aloud text keep signs and units', () => {
  const colder = bank.find(({skill}) => skill === 'colder')!;
  assert.equal(answerText(colder, colder.answer), '−5 °C');
  assert.equal(spokenMath('It is −2 °C. −2 − 3 = −5', false), 'It is negative 2 degrees Celsius. negative 2 minus 3 equals negative 5');
  assert.equal(spokenMath('¿Cuál es el valor de 5²? 20 m²', true), '¿Cuál es el valor de 5 elevado a la 2? 20 metros cuadrados');
  assert.equal(spokenMath('1/2 + 1/4 = ?/4', false), '1 over 2 plus 1 over 4 equals blank over 4');
  for (const {choices, prompt, ...problem} of bank) {
    for (const [index, text] of prompt.entries()) {
      const spoken = spokenMath(`${text} ${choices.map(choice => answerText({...problem, choices, prompt}, choice)).join('. ')}`, index === 1);
      assert.doesNotMatch(spoken, /[×÷²³⁴⁵°%−/]/u, problem.id);
    }
  }
});
