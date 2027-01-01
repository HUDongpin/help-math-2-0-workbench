import assert from 'node:assert/strict';
import test from 'node:test';
import {spokenMath} from './ccss-supplement-speech.mjs';

test('fraction readings preserve the displayed units and unsimplified denominators', () => {
  assert.equal(spokenMath('1/12 = 2/24', 'en'), 'one twelfth equals two twenty-fourths');
  assert.equal(spokenMath('6 × 1/8 L = 3/4 L', 'es'),
    '6 por un octavo de litro es igual a tres cuartos de litro');
  assert.equal(spokenMath('4 1/2', 'es'), 'cuatro y medio');
  assert.equal(spokenMath('2/3 m', 'en'), 'two thirds of a meter');
  assert.throws(() => spokenMath('1/17', 'es'), /Missing spoken fraction/);
});

test('geometry readings keep the vertex order, prime marks and decimal angle', () => {
  assert.equal(spokenMath('∠DCA = ∠A', 'en'), 'angle D C A equals angle A');
  assert.equal(spokenMath('A′B′ = 3', 'es'), 'a prima, be prima es igual a 3');
  assert.equal(spokenMath('unos 53.1°', 'es'), 'aproximadamente cincuenta y tres punto uno grados');
  assert.equal(spokenMath('x + 290 = 360', 'es'), 'equis más 290 es igual a 360');
});
