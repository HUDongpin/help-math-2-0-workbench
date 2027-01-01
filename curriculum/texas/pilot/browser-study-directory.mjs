// Fresh, local browser contexts only. Exercise the learner's public directory
// without submitting answers, seeding progress or entering the teacher view.
import assert from 'node:assert/strict';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {parseArgs} from 'node:util';
import {chromium} from 'playwright';

const {values: {origin, out}} = parseArgs({options: {
  origin: {type: 'string'}, out: {type: 'string'},
}});
assert(origin && out, 'Use --origin http://127.0.0.1:4391 --out <folder>');
const host = new URL(origin);
assert(host.origin === origin && host.protocol === 'http:' && host.hostname === '127.0.0.1');
const read = name => JSON.parse(readFileSync(join(import.meta.dirname, name), 'utf8'));
const pilot = read('runtime.json'), titles = read('lesson-titles.json');
const steps = pilot.topics.flatMap(topic => topic.steps);
const grades = [3, 4, 5, 6, 7, 8];
const units = [...new Set(steps.map(s => s.unit))].sort();
assert.equal(units.length, 58);
assert.equal(steps.length, 270);
const widths = [1366, 390];
const report = {started: new Date().toISOString(), revision: pilot.revision, directories: [],
  entries: [], switches: [], searches: [], navigation: [], issues: [], passed: false};
mkdirSync(out, {recursive: true});
const browser = await chromium.launch();

async function verifyLocale(lang) {
  const es = lang === 'es', i = es ? 1 : 0;
  const home = es ? '/es' : '/', base = es ? '/es/texas' : '/texas';
  const heading = es ? 'Matemáticas de Texas' : 'Texas Math';
  const title = s => titles[s.codes.join('+')][i];
  const gradePath = g => base + '/grade-' + g;
  const unitPath = unit => gradePath(unit[0]) + '/unit-' + unit.slice(2);
  const context = await browser.newContext({serviceWorkers: 'block', reducedMotion: 'reduce',
    viewport: {width: 1366, height: 900}, locale: es ? 'es-MX' : 'en-US'});
  await context.route('**/*', route => {
    const request = route.request(), url = new URL(request.url());
    if (url.origin !== origin || url.searchParams.get('role') === 'teacher' ||
        !['GET', 'HEAD'].includes(request.method())) return route.abort();
    return route.continue();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  const at = selector => page.locator(selector);
  const catalog = at('[data-texas-catalog]');
  const issues = message => report.issues.push({lang, path: new URL(page.url()).pathname, message});
  page.on('pageerror', error => issues(String(error).slice(0, 240)));
  page.on('console', event => {
    if (event.type() === 'error') issues(event.text().slice(0, 240));
  });
  page.on('response', res => {
    if (res.status() >= 400) issues(res.status() + ' ' + new URL(res.url()).pathname);
  });

  async function size(width) {
    await page.setViewportSize({width, height: width === 390 ? 844 : 900});
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
  }

  async function open(path) {
    const response = await page.goto(origin + path, {waitUntil: 'domcontentloaded'});
    assert.equal(response?.status(), 200, path);
    assert.equal(page.url(), origin + path);
  }

  async function directory(path, id, expectedHeading) {
    await page.waitForURL(origin + path);
    await at('[data-texas-catalog="' + id + '"]').waitFor();
    assert.equal(await at('html').getAttribute('lang'), lang);
    assert.equal(await catalog.locator('h1').innerText(), expectedHeading);
    assert.equal(await at('[data-study-home]').getAttribute('href'), home);
    assert.equal(await at('[data-study-language]').getAttribute('href'), es ? path.slice(3) : '/es' + path);
    await at('[data-study-progress]').waitFor();
    const cards = steps.filter(s => id === 'all' || s.unit === id || s.grade === id);
    const rows = typeof id === 'string' && id !== 'all' ? cards.map((s, n) => ({
      code: s.codes[0], title: title(s), objective: s.title[i], teks: 'TEKS ' + s.codes.join(' / '),
      href: path + '/lesson-' + String(n + 1).padStart(2, '0'),
    })) : [];
    for (const width of widths) {
      await size(width);
      const data = await catalog.evaluate(main => {
        const nodes = selector => [...main.querySelectorAll(selector)];
        const links = selector => nodes(selector).map(el => [el.querySelector('strong').innerText, el.getAttribute('href')]);
        const faults = [];
        if (document.documentElement.scrollWidth > innerWidth + 1) faults.push('page overflow');
        for (const el of nodes('h1,h2,a,button,input,a strong,a small')) {
          const box = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          if (!box.width || !box.height || style.visibility === 'hidden' || box.left < -1 || box.right > innerWidth + 1) {
            faults.push('bounds ' + el.textContent.slice(0, 70));
          }
          if (el.matches('a strong,a small') && style.display !== 'inline' &&
              (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)) {
            faults.push('clipped ' + el.textContent);
          }
        }
        const stars = nodes('[data-study-star]');
        for (const [n, star] of stars.entries()) {
          const box = star.getBoundingClientRect();
          if (box.width < 44 || box.height < 44) faults.push('small star ' + n);
          for (const other of stars.slice(n + 1)) {
            const b = other.getBoundingClientRect();
            if (box.left < b.right && b.left < box.right && box.top < b.bottom && b.top < box.bottom)
              faults.push('overlapping stars ' + n);
          }
        }
        return {
          faults, grades: links('[data-study-grade]'), units: links('[data-study-unit]'),
          rows: nodes('[data-study-lesson]').map(el => ({
            code: el.dataset.studyLesson, title: el.querySelector('strong').innerText,
            objective: el.querySelector('small + span').innerText,
            teks: el.querySelector('small').innerText, href: el.getAttribute('href'),
          })),
          stars: stars.map(el => [el.dataset.studyStar, el.getAttribute('aria-label'), el.getAttribute('href')]),
        };
      });
      const where = path + ' @ ' + width;
      assert.deepEqual(data.faults, [], where);
      assert.deepEqual(data.grades, id === 'all' ? grades.map(g => [(es ? 'Grado ' : 'Grade ') + g, gradePath(g)]) : [], where);
      assert.deepEqual(data.units, typeof id === 'number' ? units.filter(u => Number(u[0]) === id)
        .map(u => [cards.find(c => c.unit === u).unitTitle[i], unitPath(u)]) : [], where);
      assert.deepEqual(data.rows, rows, where);
      assert.deepEqual(data.stars, rows.map((r, n) => [r.code, (n + 1) + '. ' + r.title, r.href]), where);
      if (['all', 4, '3-05', '7-08'].includes(id)) {
        await page.screenshot({path: join(out, lang + '-' + id + '-' + width + '.png'), fullPage: true});
      }
    }
    report.directories.push({lang, path, widths, lessons: rows.map(r => r.teks)});
  }

  async function exerciseLinks(unit) {
    const path = unitPath(unit);
    const selected = steps.find(s => s.codes.includes('7.12B'));
    const code = selected.codes[0];
    const alternate = es ? path.slice(3) : '/es' + path;
    await at('[data-study-language]').click();
    await page.waitForURL(origin + alternate);
    await at('[data-texas-catalog="' + unit + '"]').waitFor();
    assert.equal(await at('html').getAttribute('lang'), es ? 'en' : 'es');
    assert.equal(await catalog.locator('h1').innerText(), selected.unitTitle[1 - i]);
    await at('[data-study-language]').click();
    await page.waitForURL(origin + path);
    await at('[data-texas-catalog="' + unit + '"]').waitFor();
    assert.equal(await catalog.locator('h1').innerText(), selected.unitTitle[i]);
    report.switches.push({lang, path, alternate});
    for (const [kind, width] of [['star', 390], ['lesson', 1366]]) {
      await size(width);
      const link = at('[data-study-' + kind + '="' + code + '"]');
      const href = await link.getAttribute('href');
      await link.click();
      await page.waitForURL(url => url.origin === origin && url.pathname === href);
      const stage = at('[data-study-step="' + selected.id + '"] [data-texas-stage="' + code + '"]');
      await stage.waitFor();
      assert.equal(await stage.locator('h1').innerText(), title(selected));
      assert.equal(await stage.locator('[data-lesson-galaxy]').getAttribute('href'), path);
      if (kind === 'star') await stage.locator('[data-lesson-galaxy]').click();
      else await page.goBack({waitUntil: 'domcontentloaded'});
      await page.waitForURL(origin + path);
      await link.waitFor();
      report.navigation.push({lang, path, kind, width, href});
    }
  }

  try {
    await open(home);
    const entry = at('[data-role-preview="student"] [data-texas-study-entry]');
    for (const width of widths) {
      await size(width);
      await entry.waitFor();
      assert.equal(await entry.getAttribute('href'), base);
      assert((await entry.innerText()).includes('Texas TEKS'));
      await entry.click({trial: true});
      report.entries.push({lang, width, href: base});
    }
    await entry.click();
    await directory(base, 'all', heading);
    const filter = at('[data-study-search]');
    for (const query of ['7.6F', 'TEKS 7.12B', '7.6F 7.12B', ...titles['7.6F+7.12B']]) {
      await filter.fill(query);
      const result = at('[data-study-lesson="7.6F"]');
      await result.waitFor();
      assert.equal(await result.locator('strong').innerText(), titles['7.6F+7.12B'][i]);
      assert((await result.locator('small').innerText()).startsWith('TEKS 7.6F / 7.12B'));
      assert.equal(await result.getAttribute('href'), unitPath('7-08') + '/lesson-03');
      report.searches.push({lang, query});
    }
    await filter.fill('');
    await at('[data-study-grade="3"]').waitFor();
    for (const grade of grades) {
      if (grade === 3) await at('[data-study-grade="3"]').click();
      else await open(gradePath(grade));
      await directory(gradePath(grade), grade, (es ? 'Grado ' : 'Grade ') + grade);
      const group = units.filter(unit => Number(unit[0]) === grade);
      for (const [n, unit] of group.entries()) {
        if (n === 0) await at('[data-study-unit="' + unit + '"]').click();
        else await open(unitPath(unit));
        await directory(unitPath(unit), unit, steps.find(s => s.unit === unit).unitTitle[i]);
        if (unit === '7-08') await exerciseLinks(unit);
      }
      console.log(lang, grade, group.length, 'units');
    }
    await at('[data-study-home]').click();
    await page.waitForURL(origin + home);
    await entry.waitFor();
  } catch (error) {
    issues(String(error).slice(0, 500));
    await page.screenshot({path: join(out, lang + '-failure.png')}).catch(() => {});
    throw error;
  } finally {
    await context.close();
  }
}

try {
  for (const lang of ['en','es']) await verifyLocale(lang);
  assert.equal(report.directories.length, 130);
  assert.equal(report.directories.flatMap(d => d.lessons).length, 540);
  assert.equal(report.navigation.length, 4);
  assert.equal(report.searches.length, 10);
  assert.deepEqual(report.issues, []);
  report.passed = true;
} finally {
  report.ended = new Date().toISOString();
  writeFileSync(join(out, 'directory.json'), JSON.stringify(report, null, 2) + '\n');
  await browser.close();
}
