import AxeBuilder from '@axe-core/playwright';
import {expect, test, type Page} from '@playwright/test';

// Needs the local demo: start `npm run dev:trial`, then run with
// HELP_MATH_TRIAL_DEMO=1 PLAYWRIGHT_PORT=3275 PLAYWRIGHT_REUSE_EXISTING_SERVER=1
test.skip(process.env.HELP_MATH_TRIAL_DEMO !== '1', 'The local trial demo is off.');

const platforms = [
  {name: 'Google', source: 'Google Classroom'},
  {name: 'Clever', source: 'Clever'},
  {name: 'ClassLink', source: 'ClassLink'},
];

async function signIn(page: Page, platform: string, person: RegExp) {
  await page.getByRole('button', {name: 'Sign In', exact: true}).click();
  await page.getByRole('button', {name: `Continue with ${platform}`}).click();
  await expect(page.getByRole('heading', {name: `Practice sign-in: ${platform}`})).toBeFocused();
  await page.getByRole('button', {name: person}).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
}

for (const {name, source} of platforms) {
  test(`${name}: a teacher imports classes, then a student replaces them`, async ({page, baseURL}) => {
    const outside: string[] = [];
    page.on('request', (request) => {
      if (/^https?:/u.test(request.url()) && !request.url().startsWith(baseURL!)) outside.push(request.url());
    });
    await page.goto('/?role=teacher&screen=studio', {waitUntil: 'networkidle'});
    await signIn(page, name, /M\. Rivera/u);
    await expect(page.locator('[data-trial-account="teacher"]')).toContainText(`Teacher · ${name} · Demo`);

    const classes = page.locator('[data-school-classes]');
    await classes.getByRole('button', {name: `Import from ${source}`}).click();
    await classes.getByRole('checkbox', {name: /Period 5/u}).uncheck();
    await classes.getByRole('button', {name: 'Import classes'}).click();
    await expect(classes.getByRole('status')).toHaveText('Classes imported: 1. Choose one in the Class menu.');
    await expect(classes.getByRole('listitem')).toHaveCount(1);

    await page.reload({waitUntil: 'networkidle'});
    await expect(classes.getByRole('listitem')).toHaveCount(1);

    await page.getByRole('button', {name: 'Sign out'}).click();
    await signIn(page, name, /Ana R\./u);
    await expect(page.locator('[data-trial-account="student"]')).toContainText(`Student · ${name} · Demo`);
    await expect(classes).toHaveCount(0);

    await page.getByRole('button', {name: 'Sign out'}).click();
    await signIn(page, name, /M\. Rivera/u);
    await expect(classes.getByRole('listitem')).toHaveCount(0);
    expect(outside).toEqual([]);
  });
}

test('an imported class appears in the class picker without invented results', async ({page}) => {
  await page.goto('/?role=teacher&screen=studio', {waitUntil: 'networkidle'});
  await signIn(page, 'Google', /M\. Rivera/u);
  await page.getByRole('button', {name: 'Import from Google Classroom'}).click();
  await page.getByRole('button', {name: 'Import classes'}).click();
  const picker = page.getByRole('combobox', {name: 'Class', exact: true});
  await picker.selectOption({label: 'Grade 4 Math, Period 3'});
  const home = page.locator('[data-workspace-screen="studio"]');
  await expect(home.getByRole('heading', {name: 'No results yet'})).toBeVisible();
  await expect(home.getByText('Alma V.', {exact: true})).toBeVisible();
  await home.getByRole('button', {name: 'Plan first lesson'}).click();
  await expect(page.getByRole('button', {name: 'Assign to Period 3'})).toBeVisible();
  // `npm run dev:demo` shows Texas beside the practice sign-in.
  if (process.env.HELP_MATH_TEXAS_PILOT === '1') {
    await expect(page.getByRole('navigation', {name: 'Texas pilot'})).toBeVisible();
  }
  await page.getByRole('button', {name: 'Sign out'}).click();
  await page.goto('/?role=teacher', {waitUntil: 'networkidle'});
  await expect(picker.getByRole('option')).toHaveCount(2);
});

test('an edited saved role cannot override the school record', async ({page}) => {
  await page.goto('/', {waitUntil: 'networkidle'});
  await signIn(page, 'Clever', /Ana R\./u);
  await page.evaluate(() => sessionStorage.setItem('helpmath:trial-demo-role:v1', 'teacher'));
  await page.reload({waitUntil: 'networkidle'});
  await expect(page.locator('[data-trial-account="student"]')).toBeVisible();
});

test('the password demo account still works and has no class import', async ({page}) => {
  await page.goto('/?role=teacher&screen=studio', {waitUntil: 'networkidle'});
  await page.getByRole('button', {name: 'Sign In', exact: true}).click();
  await page.getByRole('button', {name: 'Teacher', exact: true}).last().click();
  await page.getByRole('button', {name: /Fill demo account/u}).click();
  await page.getByRole('dialog').getByRole('button', {name: 'Sign In', exact: true}).click();
  await expect(page.locator('[data-trial-account="teacher"]')).toContainText('Teacher · Demo');
  await expect(page.locator('[data-teacher-help]')).toBeVisible();
  await expect(page.locator('[data-school-classes]')).toHaveCount(0);
});

test('student notes are gone for the next person on a shared computer', async ({page}) => {
  await page.goto('/?role=teacher&screen=class', {waitUntil: 'networkidle'});
  await signIn(page, 'Clever', /M\. Rivera/u);
  await page.goto('/?role=teacher&screen=class', {waitUntil: 'networkidle'});
  const openStudent = () => page.locator('[data-teacher-mastery]').getByRole('button', {name: /Ana R\./}).click();
  await openStudent();
  const detail = page.getByRole('dialog', {name: /Ana R\./});
  await detail.getByLabel('New note').fill('Ready for the next lesson.');
  await detail.getByRole('button', {name: 'Save note'}).click();
  await expect(detail.getByText('Ready for the next lesson.', {exact: true})).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', {name: 'Sign out'}).click();
  await page.goto('/?role=teacher&screen=class', {waitUntil: 'networkidle'});
  await openStudent();
  await expect(detail.getByLabel('New note')).toBeVisible();
  await expect(detail.getByText('Ready for the next lesson.')).toHaveCount(0);
});

for (const width of [320, 1280]) {
  test(`Spanish window and import fit and pass axe at ${width}px`, async ({page}, info) => {
    await page.setViewportSize({width, height: 720});
    await page.goto('/es?role=teacher&screen=studio', {waitUntil: 'networkidle'});
    await page.getByRole('button', {name: 'Iniciar sesión', exact: true}).click();
    const dialog = page.getByRole('dialog');
    const check = async (scope: string, shot: string) => {
      const {violations} = await new AxeBuilder({page}).include(scope).analyze();
      expect(violations.map(({id}) => id)).toEqual([]);
      expect(await page.locator(scope).evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
      await page.screenshot({path: info.outputPath(shot)});
    };
    await expect(dialog.getByRole('button', {name: /^Continuar con/u})).toHaveCount(3);
    await check('dialog', 'login.png');

    await dialog.getByRole('button', {name: 'Continuar con ClassLink'}).press('Enter');
    await expect(dialog.getByRole('heading', {name: 'Práctica: ClassLink'})).toBeFocused();
    await check('dialog', 'people.png');
    await page.keyboard.press('Shift+Tab');
    await expect(dialog.getByRole('button', {name: 'Volver al inicio de sesión'})).toBeFocused();
    await dialog.getByRole('button', {name: /M\. Rivera/u}).click();

    const classes = page.locator('[data-school-classes]');
    await classes.getByRole('button', {name: 'Importar de ClassLink'}).click();
    await classes.scrollIntoViewIfNeeded();
    await check('[data-school-classes]', 'choose.png');
    await classes.getByRole('button', {name: 'Importar clases'}).click();
    await expect(classes.getByRole('listitem')).toHaveCount(2);
    await check('[data-school-classes]', 'imported.png');
  });
}
