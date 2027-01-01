import assert from 'node:assert/strict';

// The caller finishes the narration first. Use only visible controls and
// independently specified results, including the intermediate quantities.
export async function exploreAddition(page, code, locale) {
  const lab = page.locator('[data-addition-lab="' + code + '"]');
  const next = page.locator('button[data-lesson-nav="action-next"]:visible');
  const action = id => lab.locator('[data-add-action="' + id + '"]');
  const field = name => lab.locator('[data-add-field="' + name + '"]');
  const used = [];
  const text = async (en, es) => {
    const expected = locale === 'es' ? es : en;
    const actual = (await lab.innerText()).replace(/\s+/g, ' ');
    assert(actual.includes(expected), code + ' expected ' + expected + ' in ' + actual);
  };
  const locked = async (wrong = false) => {
    assert.equal(await lab.getAttribute('data-lab-complete'), 'false', code + ' completed too soon');
    assert(await next.isDisabled(), code + ' Next enabled too soon');
    if (wrong) assert(await lab.locator('[data-add-feedback=hint]').isVisible(), code + ' no feedback');
  };
  const press = async (id, key) => {
    assert(await action(id).isVisible() && await action(id).isEnabled(), id);
    if (key) await action(id).press(key);
    else await action(id).click();
    used.push(key ? id + ':' + key : id);
  };
  const enter = async (name, value, keyboard = false) => {
    await field(name).fill(String(value));
    used.push(name + '=' + value);
    await locked();
    if (keyboard) {
      await field(name).press('Enter');
      used.push('check-' + name + ':Enter');
    } else await press('check-' + name);
  };
  assert.equal(await lab.getAttribute('lang'), locale);
  assert.equal(await lab.getAttribute('data-lab-beat'), '2');
  await locked();
  let expected;
  if (code === '3.4B') {
    await text('Choose the nearest hundred for each day.', 'Elige la centena más cercana para cada día.');
    await press('mon-200'); await locked(true);
    await text('13 away from 300', '13 de 300');
    await press('mon-300', 'Enter'); await locked();
    assert(await action('mon-300').isDisabled());
    assert.equal(await field('estimate').count(), 0);
    await press('tue-100'); await locked(true);
    await text('4 away from 200', '4 de 200');
    await press('tue-200'); await locked();
    assert(await action('check-estimate').isDisabled());
    await enter('estimate', 483); await locked(true);
    await text('3 hundreds and 2 hundreds', '3 centenas y 2 centenas');
    await enter('estimate', 500, true);
    await text('300 + 200 = 500. The estimate', '300 + 200 = 500. La estimación');
    expected = '287 + 196 ≈ 500';
  } else if (code === '3.5A') {
    await text('Add 85 books.', 'Agrega 85 libros.');
    await press('left-85'); await locked(true);
    assert.equal(await lab.locator('[data-add-jump]').count(), 0);
    await press('right-85', 'Space'); await locked();
    await text('You have 325 books.', 'Tienes 325 libros.');
    const dot = move => lab.locator('[data-add-jump="' + move + '"] circle');
    const start = Number(await lab.locator('svg[role=img] > circle').getAttribute('cx'));
    const end = Number(await dot(85).getAttribute('cx'));
    assert(end > start);
    await press('right-60'); await locked(true);
    assert.equal(await field('books').count(), 0);
    await press('left-60'); await locked();
    const back = Number(await dot(-60).getAttribute('cx'));
    assert(start < back && back < end && (end - start) * 60 === (end - back) * 85);
    await enter('books', 325); await locked(true);
    await text('count back six tens', 'retrocede seis decenas');
    await enter('books', 265);
    await text('25 more books', '25 libros más');
    expected = '240 + 85 − 60 = 265';
  } else if (code === '3.4A') {
    const quantity = row => lab.locator('[data-add-stock="' + row + '"] b').innerText();
    await text('Seeds in the shop', 'Semillas en la tienda');
    assert.equal(await quantity(0), '600');
    assert.equal(await quantity(1), '?');
    await enter('remaining', 372); await locked(true);
    await enter('remaining', 362, true); await locked();
    assert.equal(await quantity(1), '362');
    assert.equal(await field('stock').inputValue(), '');
    await enter('stock', 267); await locked(true);
    await enter('stock', 457); await locked();
    assert.equal(await quantity(2), '457');
    await press('repeat-buy'); await locked(true);
    await press('undo-buy'); await locked();
    await text('457 − 95 = 362. Now undo the sale.', '457 − 95 = 362. Ahora deshaz la venta.');
    await press('repeat-sale'); await locked(true);
    await press('undo-sale', 'Enter');
    assert.equal(await lab.locator('[data-add-proof]').innerText(), '457 − 95 + 238 = 600');
    await text('returned to the starting amount', 'Volviste a la cantidad inicial');
    expected = '600 − 238 + 95 = 457';
  } else if (code === '3.4C') {
    await text('Select each bill and coin once.', 'Elige cada billete y moneda una vez.');
    const subtotal = n => lab.locator('[data-add-subtotal="' + n + '"]').innerText();
    await press('money-2', 'Space'); await locked();
    assert.equal(await subtotal(25), '25¢');
    await press('money-2'); await locked();
    assert.equal(await subtotal(25), '0¢');
    for (const i of [0, 2, 1, 3, 4, 5, 6, 7]) {
      assert.equal(await field('coins').count(), 0);
      await press('money-' + i); await locked();
    }
    assert.equal(await lab.locator('[aria-pressed=true]').count(), 8);
    assert.deepEqual(await Promise.all([100, 25, 10, 1].map(subtotal)), ['200¢', '75¢', '10¢', '2¢']);
    await enter('coins', 75); await locked(true);
    await enter('coins', 87); await locked();
    assert.equal(await field('cents').inputValue(), '');
    assert(await action('money-0').isDisabled());
    await enter('cents', '2.87'); await locked(true);
    await text('Use digits only.', 'Usa solo cifras.');
    await enter('cents', 187); await locked(true);
    await enter('cents', 287, true);
    assert.equal(await lab.locator('[data-add-proof]').innerText(), '200¢ + 75¢ + 10¢ + 2¢ = 287¢');
    await text('2 whole dollars and 87 cents', '2 dólares enteros y 87 centavos');
    expected = '287¢ = $2.87';
  } else {
    assert.fail('Unsupported addition lab ' + code);
  }
  await lab.locator('[data-add-feedback=success]').waitFor({state: 'visible'});
  assert.equal(await lab.getAttribute('data-lab-complete'), 'true');
  assert.equal(await lab.locator('[data-add-result]').innerText(), expected);
  return used;
}
