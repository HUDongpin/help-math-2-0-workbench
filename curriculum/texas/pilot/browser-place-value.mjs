import assert from 'node:assert/strict';

// Called after the narrated model finishes. Drive only learner controls and
// check independently specified answers, including wrong and partial work.
export async function explorePlaceValue(page, code, locale) {
  const used = [];
  const lab = page.locator('[data-place-lab="' + code + '"]');
  const next = page.locator('button[data-lesson-nav="action-next"]:visible');
  const button = action => lab.locator('[data-pv-action="' + action + '"]');
  const press = async action => {
    await button(action).click();
    used.push(action);
  };
  const locked = async (wrong = false) => {
    assert.equal(await lab.getAttribute('data-lab-complete'), 'false', code + ' unlocked early');
    assert(await next.isDisabled(), code + ' Next was enabled too soon');
    if (wrong) assert(await lab.locator('[data-pv-feedback="hint"]').isVisible(), code + ' missing feedback');
  };
  const tryWrong = async action => {await press(action); await locked(true);};
  const part = async action => {await press(action); await locked();};
  const expression = async () => {
    const readout = lab.locator('[data-pv-expression]');
    const separate = await readout.locator('span').allInnerTexts();
    return (separate.length ? separate.join(' ') : await readout.innerText()).replace(/\s+/g, ' ').trim();
  };
  assert.equal(await lab.getAttribute('lang'), locale);
  assert.equal(await lab.getAttribute('data-lab-beat'), '2');
  await locked();
  let expected;
  if (code === '3.2B') {
    await tryWrong('trade-1');
    await tryWrong('trade-100');
    await part('trade-10');
    assert(await lab.locator('[data-pv-grouped=true]').isVisible());
    await press('split');
    assert(await lab.locator('[data-pv-grouped=false]').isVisible());
    expected = '10 × 10,000 = 100,000';
  } else if (code === '3.2A' || code === '4.2B') {
    const large = code === '4.2B';
    if (large) {
      assert.equal(await lab.locator('[role=img]').nth(0).locator('[data-shaded=true]').count(), 6);
      assert.equal(await lab.locator('[role=img]').nth(1).locator('[data-shaded=true]').count(), 60);
    }
    for (const n of large ? [2000, 50000000, 0.6] : [7000, 40, 60]) await tryWrong('value-' + n);
    for (const n of large ? [800000000, 5000000, 20000, 10, 3] : [70000, 400]) {
      await part('value-' + n);
      assert(await button('value-' + n).isDisabled());
    }
    await press(large ? 'value-0.06' : 'value-6');
    expected = large ? '800,000,000 + 5,000,000 + 20,000 + 10 + 3 + 0.06' : '70,000 + 400 + 6';
  } else if (code === '3.2D' || code === '4.2C') {
    const large = code === '4.2C';
    const [a, b, c] = large ? [999900000, 999990000, 1000000000] : [99909, 99990, 100000];
    await tryWrong(large ? 'place-100000' : 'place-100');
    await part(large ? 'place-10000' : 'place-10');
    assert.equal(await lab.locator('[data-marked=true]').count(), 2);
    await tryWrong('order-' + b);
    await part('order-' + a);
    await tryWrong('order-' + c);
    await part('order-' + b);
    await press('order-' + c);
    expected = large ? '999,900,000 < 999,990,000 < 1,000,000,000' : '99,909 < 99,990 < 100,000';
  } else if (code === '3.2C' || code === '4.2D') {
    const large = code === '4.2D';
    const marker = lab.locator('[data-pv-marker]');
    const correct = large ? 'round-3000000' : 'round-40000';
    assert(await button(correct).isDisabled());
    assert.equal(await marker.inputValue(), large ? '2930000' : '35000');
    await part('back');
    await part('forward');
    const steps = large ? 2 : 14;
    for (let i = 0; i < steps; i++) await marker.press('ArrowRight');
    used.push('ArrowRight × ' + steps);
    assert.equal(await lab.locator('[data-pv-point]').innerText(), large ? '2,950,000' : '36,400');
    await tryWrong(large ? 'round-2900000' : 'round-30000');
    await press(correct);
    expected = large ? '2,950,000 ≈ 3,000,000' : '36,400 ≈ 40,000';
  } else if (code === '4.2A') {
    await tryWrong('factor-tenth');
    await part('factor-10');
    await tryWrong('factor-10');
    await press('factor-tenth');
    expected = '40 = 10 × 4 40 = 1/10 × 400';
  } else if (code === '4.4G') {
    await tryWrong('dividend-3200');
    await tryWrong('dividend-3980');
    await part('dividend-4000');
    const quotient = lab.locator('[data-pv-quotient]');
    assert(await button('check').isDisabled());
    await quotient.fill('5.00');
    used.push('quotient=5.00');
    await tryWrong('check');
    await quotient.fill('400');
    used.push('quotient=400');
    await tryWrong('check');
    assert((await lab.innerText()).includes('8 × 400 = 3,200'));
    await quotient.fill('500');
    used.push('quotient=500');
    await press('check');
    assert((await lab.innerText()).includes('8 × 500 = 4,000'));
    assert.equal(await lab.locator('[data-filled=true]').count(), 8);
    expected = '3,981 ÷ 8 ≈ 500';
  } else {
    assert.fail('Unsupported place-value lab ' + code);
  }
  await lab.locator('[data-pv-feedback=success]').waitFor({state: 'visible'});
  assert.equal(await lab.getAttribute('data-lab-complete'), 'true');
  assert.equal(await expression(), expected, code + ' outcome');
  return used;
}
