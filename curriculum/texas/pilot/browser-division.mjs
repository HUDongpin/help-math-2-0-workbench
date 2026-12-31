import assert from 'node:assert/strict';

// Start after ordinary narration. Only the learner's controls change the
// model. Check the quantities in the drawing as well as the equations.
export async function exploreDivision(page, code, lang) {
  const lab = page.locator('[data-division-lab="' + code + '"]');
  const next = page.locator('button[data-lesson-nav="action-next"]:visible');
  const action = id => lab.locator('[data-div-action="' + id + '"]');
  const field = name => lab.locator('[data-div-field="' + name + '"]');
  const used = [];
  const localized = async (en, es) => {
    const expected = lang === 'es' ? es : en;
    assert((await lab.innerText()).replace(/\s+/g, ' ').includes(expected), code + ' expected ' + expected);
  };
  const locked = async (wrong = false) => {
    assert.equal(await lab.getAttribute('data-lab-complete'), 'false', code + ' unlocked too early');
    assert(await next.isDisabled(), code + ' Next enabled before completion');
    if (wrong) assert(await lab.locator('[data-div-feedback=hint]').isVisible(), code + ' missing feedback');
  };
  const press = async (id, key) => {
    const control = action(id);
    assert(await control.isVisible() && await control.isEnabled(), code + ' ' + id);
    if (key) await control.press(key);
    else await control.click();
    used.push(key ? id + ':' + key : id);
  };
  const wrong = async id => {await press(id); await locked(true);};
  const enter = async (name, value, keyboard = false) => {
    await field(name).fill(String(value));
    used.push(name + '=' + value);
    await locked();
    if (keyboard) {
      await field(name).press('Enter');
      used.push('check-' + name + ':Enter');
    } else await press('check-' + name);
  };
  const reject = async (name, value) => {
    await enter(name, value);
    await locked(true);
    assert.equal(await field(name).getAttribute('aria-invalid'), 'true');
  };
  const empty = async name => {
    assert.equal(await field(name).inputValue(), '');
    assert(await action('check-' + name).isDisabled());
  };
  assert.equal(await lab.getAttribute('lang'), lang);
  assert.equal(await lab.getAttribute('data-lab-beat'), '2');
  await locked();
  let expected;
  if (code === '3.4H') {
    const round = async n => {
      await locked();
      const left = 42 - 6 * n;
      assert.equal(await lab.locator('[data-div-left]').innerText(), String(left));
      assert.equal(await lab.locator('[data-div-reserve=true]').count(), left);
      const cups = await lab.locator('[data-div-cup]').evaluateAll(
        elements => elements.map(cup => cup.querySelectorAll('[data-div-counter]').length));
      assert.deepEqual(cups, Array(6).fill(n));
      assert.equal(await field('share').count(), n === 7 ? 1 : 0);
    };
    await localized('One in each cup', 'Una en cada vaso');
    assert(await action('undo').isDisabled());
    await round(0);
    await press('deal', 'Space'); await round(1);
    await press('undo'); await round(0);
    for (let n = 1; n <= 7; n++) {
      await press('deal', n === 1 ? 'Enter' : undefined);
      await round(n);
    }
    assert(await action('deal').isDisabled());
    await empty('share');
    await reject('share', '7.0');
    await reject('share', 6);
    await enter('share', 7, true);
    await localized('Each cup holds 7 counters', 'Cada vaso tiene 7 fichas');
    expected = '42 ÷ 6 = 7';
  } else if (code === '3.4J') {
    await localized('Equal groups', 'Grupos iguales');
    const size = async (n, product) => {
      await locked();
      const groups = await lab.locator('[data-div-group]').evaluateAll(
        elements => elements.map(group => group.querySelectorAll('[data-div-dot]').length));
      assert.deepEqual(groups, Array(9).fill(n));
      assert.equal(await lab.locator('[data-div-product]').innerText(), '9 × ' + n + ' = ' + product);
      assert.equal(await action('quotient-6').isEnabled(), product === 54);
    };
    await size(4, 36);
    await press('more', 'Enter'); await size(5, 45);
    await press('more'); await size(6, 54);
    await press('more'); await size(7, 63);
    await press('less'); await size(6, 54);
    await wrong('quotient-9'); await localized('9 × 9 = 81', '9 × 9 = 81');
    await wrong('quotient-5'); await localized('9 × 5 = 45', '9 × 5 = 45');
    await press('quotient-6');
    await localized('Each group has 6 dots', 'Cada grupo tiene 6 puntos');
    expected = '54 ÷ 9 = 6';
  } else if (code === '3.4F' || code === '3.5D') {
    const missing = code === '3.5D';
    const values = missing ? [8,7,56] : [48,48,8,6,100,10];
    const facts = missing ? ['7 × 8 = 56','56 ÷ 7 = 8','7 × 8 = 56']
      : ['6 × 8 = 48','8 × 6 = 48','48 ÷ 6 = 8','48 ÷ 8 = 6','10 × 10 = 100','100 ÷ 10 = 10'];
    const rows = missing ? [7,7,7] : [6,8,6,8,10,10];
    const wrongAnswers = missing ? [7,8,15] : [14,42,6,8,20,100];
    if (missing) await localized('Find the number in each row', 'Halla cuántos hay en cada fila');
    else await localized('Complete the facts for', 'Completa las operaciones con');
    for (const [i, n] of values.entries()) {
      const name = (missing ? 'box' : 'fact') + i;
      await empty(name);
      const array = lab.locator('[data-div-rows="' + rows[i] + '"]');
      assert.equal(await array.locator('i').count(), missing ? 56 : i < 4 ? 48 : 100);
      await reject(name, wrongAnswers[i]);
      await enter(name, n, i % 2 === 0);
      assert.equal(await lab.locator('[data-div-fact="' + i + '"][data-solved=true]').innerText(), facts[i]);
      if (missing || i + 1 < values.length) await locked();
    }
    if (missing) {
      await wrong('verify-6'); await wrong('verify-8');
      await press('verify-7', 'Enter');
      await localized('The divisor times', 'El divisor multiplicado');
      expected = '7 × 8 = 56';
    } else {
      await localized('Switch the factors', 'Intercambia los factores');
      expected = '6 × 8 = 8 × 6 = 48';
    }
  } else if (code === '3.5B') {
    await localized('4 trays of 9 rolls', '4 bandejas de 9 panes');
    assert.equal(await lab.locator('[data-div-tray]').count(), 4);
    assert.equal(await lab.locator('[data-div-tray] i').count(), 36);
    await empty('rolls'); await reject('rolls', 13);
    await enter('rolls', 36, true); await locked();
    for (const n of [4,9,6]) {
      await press('parts-' + n); await locked(n !== 6);
      assert.equal(await lab.locator('[data-div-part]').count(), n);
      assert.equal(await field('table').count(), n === 6 ? 1 : 0);
    }
    await empty('table'); await reject('table', 9); await enter('table', 6);
    assert.deepEqual(await lab.locator('[data-div-part]').allInnerTexts(), Array(6).fill('6'));
    await localized('Both strips hold 36 rolls', 'Las dos tiras representan 36 panes');
    expected = '4 × 9 = 36 36 ÷ 6 = 6';
  } else if (code === '3.4K') {
    await localized('8 bags of 6 beads', '8 bolsas con 6 cuentas cada una');
    const beads = () => lab.locator('[data-div-bead]').evaluateAll(
      nodes => nodes.map(bead => [bead.dataset.divBead, bead.querySelector('circle').getAttribute('fill')]));
    const original = await beads();
    assert.equal(original.length, 48);
    assert.equal(new Set(original.map(([id]) => id)).size, 48);
    assert.equal(await lab.locator('[data-div-bag]').count(), 8);
    await empty('beads'); await reject('beads', 14);
    await enter('beads', 48, true); await locked();
    await wrong('size-3'); await wrong('size-6');
    assert.equal(await field('bracelets').count(), 0);
    await press('size-4'); await locked();
    assert.deepEqual(await beads(), original);
    assert.equal(await lab.locator('[data-div-bag]').count(), 0);
    const rings = await lab.locator('[data-div-bracelet]').evaluateAll(
      elements => elements.map(ring => ring.querySelectorAll('[data-div-bead]').length));
    assert.deepEqual(rings, Array(12).fill(4));
    await empty('bracelets'); await reject('bracelets', 8); await enter('bracelets', 12);
    await localized('12 bracelets use exactly 48 beads', '12 pulseras usan exactamente 48 cuentas');
    expected = '8 × 6 = 48 48 ÷ 4 = 12';
  } else assert.fail('Unsupported division activity ' + code);
  await lab.locator('[data-div-feedback=success]').waitFor({state:'visible'});
  assert.equal(await lab.getAttribute('data-lab-complete'), 'true');
  const result = lab.locator('[data-div-expression]');
  const parts = await result.locator('span').allInnerTexts();
  assert.equal(parts.length ? parts.join(' ') : await result.innerText(), expected, code + ' final equation');
  return used;
}
