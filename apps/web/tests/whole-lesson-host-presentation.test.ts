import assert from 'node:assert/strict';
import test from 'node:test';

import {
  DEFAULT_WHOLE_LESSON_HOST_PRESENTATION,
  isModernWideShellEnabled,
  resolveWholeLessonHostPresentation,
  wholeLessonContentPlane,
} from '../lib/whole-lesson-host-presentation';
import {G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR} from '../lib/g4-l3-whole-lesson-player-descriptor';
import {G5_L4_WHOLE_LESSON_PLAYER_DESCRIPTOR} from '../lib/g5-l4-whole-lesson-player-descriptor';
import {buildG3L2WholeLessonPlayerDescriptor} from '../lib/g3-l2-whole-lesson-player-descriptor';

const AUTHORED_STAGE = Object.freeze({height: 600, width: 800});

test('the content plane is the authored stage minus the declared chrome bands', () => {
  const plane = wholeLessonContentPlane({
    stage: AUTHORED_STAGE,
    headerHeight: 109,
    footerHeight: 76,
  });
  assert.equal(plane.width, 800);
  assert.equal(plane.height, 415);
  assert.equal(plane.top, 109);
});

test('the presented band is wider than 16:9', () => {
  const plane = wholeLessonContentPlane({
    stage: AUTHORED_STAGE,
    headerHeight: 109,
    footerHeight: 76,
  });
  const aspect = plane.width / plane.height;
  assert.ok(aspect > 16 / 9, `expected ${aspect} to exceed 16/9`);
  assert.ok(Math.abs(aspect - 1.9277) < .001);
});

test('the offsets place the authored stage behind the band window', () => {
  const plane = wholeLessonContentPlane({
    stage: AUTHORED_STAGE,
    headerHeight: 109,
    footerHeight: 76,
  });
  // 600 / 415 and -109 / 415, expressed as percentages of the band.
  assert.ok(Math.abs(plane.stageHeightPercent - 144.5783) < .001);
  assert.ok(Math.abs(plane.stageTopPercent - -26.2651) < .001);
  // The band's top edge must land exactly on the authored header height.
  const stageHeightInBandUnits = plane.stageHeightPercent / 100 * plane.height;
  const topInBandUnits = -plane.stageTopPercent / 100 * plane.height;
  assert.ok(Math.abs(stageHeightInBandUnits - AUTHORED_STAGE.height) < 1e-9);
  assert.ok(Math.abs(topInBandUnits - 109) < 1e-9);
});

test('the plane is derived from the G4 L3 descriptor, not restated', () => {
  const skin = G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.visualSkin;
  const plane = wholeLessonContentPlane({
    stage: G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.stage,
    headerHeight: skin.header.height,
    footerHeight: skin.footer.height,
  });
  assert.equal(plane.height, 600 - skin.header.height - skin.footer.height);
  assert.equal(plane.height, 415);
  assert.equal(plane.top, skin.header.height);
});

test('a stage fully consumed by chrome is rejected rather than inverted', () => {
  assert.throws(
    () => wholeLessonContentPlane({
      stage: AUTHORED_STAGE,
      headerHeight: 400,
      footerHeight: 200,
    }),
    /no content band remains/,
  );
});

test('non-finite and negative geometry is rejected', () => {
  assert.throws(() => wholeLessonContentPlane({
    stage: {height: 600, width: 0},
    headerHeight: 109,
    footerHeight: 76,
  }), /stage\.width/);
  assert.throws(() => wholeLessonContentPlane({
    stage: AUTHORED_STAGE,
    headerHeight: -1,
    footerHeight: 76,
  }), /headerHeight/);
  assert.throws(() => wholeLessonContentPlane({
    stage: AUTHORED_STAGE,
    headerHeight: 109,
    footerHeight: Number.NaN,
  }), /footerHeight/);
});

test('supported lessons default to widescreen without an environment override', () => {
  assert.equal(DEFAULT_WHOLE_LESSON_HOST_PRESENTATION, 'modern-wide');
  assert.ok(G5_L4_WHOLE_LESSON_PLAYER_DESCRIPTOR);
  const enabled = isModernWideShellEnabled({});
  assert.equal(enabled, true);
  for (const declared of [
    G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.visualSkin.presentations,
    G5_L4_WHOLE_LESSON_PLAYER_DESCRIPTOR.visualSkin.presentations,
    ['modern-wide'] as const,
  ]) {
    assert.equal(resolveWholeLessonHostPresentation({declared, enabled}), 'modern-wide');
  }
});

test('undeclared and unsupported lessons remain legacy with or without explicit opt-in', () => {
  for (const declared of [undefined, [] as const, ['legacy-composite'] as const]) {
    for (const enabled of [true, false]) {
      assert.equal(
        resolveWholeLessonHostPresentation({declared, enabled}),
        'legacy-composite',
      );
    }
  }
});

test('only exact true keeps widescreen on a historical dual-layout descriptor with an override', () => {
  const declared = G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.visualSkin.presentations;
  assert.equal(isModernWideShellEnabled({MODERN_WIDE_SHELL_ENABLED: 'true'}), true);
  for (const value of ['false', '', '0', '1', 'TRUE', ' true ', 'invalid']) {
    const enabled = isModernWideShellEnabled({MODERN_WIDE_SHELL_ENABLED: value});
    assert.equal(enabled, false);
    assert.equal(
      resolveWholeLessonHostPresentation({declared, enabled}),
      'legacy-composite',
    );
  }
});

test('G4 L3 is the declared widescreen pilot', () => {
  assert.deepEqual(
    [...(G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.visualSkin.presentations ?? [])],
    ['legacy-composite', 'modern-wide'],
  );
});

test('G5 L4 declares the shared widescreen HELP Math 2.0 presentation', () => {
  const descriptor = G5_L4_WHOLE_LESSON_PLAYER_DESCRIPTOR;
  assert.ok(descriptor, 'G5 L4 descriptor should be constructible');
  const declared = descriptor.visualSkin.presentations;
  assert.deepEqual(
    [...(declared ?? [])],
    ['legacy-composite', 'modern-wide'],
  );
  assert.equal(
    resolveWholeLessonHostPresentation({declared, enabled: true}),
    'modern-wide',
  );
});

test('declaring a presentation confers no acceptance', () => {
  // The widescreen presentation is a host decision. Every acceptance gate on
  // the pilot lesson must read exactly as it did before.
  const skin = G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.visualSkin;
  assert.equal(skin.kind, 'legacy-composite');
  assert.equal(skin.evidence.kind, 'ffdec-static-structural-candidate');
  assert.equal(
    skin.layoutId,
    'help-math-course-shell-800x600-v1',
  );
  assert.equal(G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.stage.width, 800);
  assert.equal(G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR.stage.height, 600);
});

test('the widescreen control bar ranks controls instead of levelling them', async () => {
  const {readFile} = await import('node:fs/promises');
  const css = await readFile(new URL('../app/globals.css', import.meta.url), 'utf8');
  const block = css.slice(css.indexOf('   Control hierarchy.'));
  const orderOf = (needle: string) => {
    const at = block.indexOf(needle);
    assert.notEqual(at, -1, `${needle} is not ranked in the control hierarchy`);
    const decl = block.slice(at).match(/order:\s*(\d+);/);
    assert.ok(decl, `${needle} has no order declaration`);
    return Number(decl![1]);
  };

  const pause = orderOf("[data-responsive-focus-key='pause']");
  const secondary = orderOf('.lesson-shell2__volume-control');
  const lookup = orderOf("[data-responsive-focus-key='exit']");
  const instrument = orderOf('.lesson-shell2__modern-transport-summary');

  assert.ok(pause < secondary, 'moving the lesson outranks adjusting playback');
  assert.ok(secondary < lookup, 'adjusting playback outranks looking things up');
  assert.ok(lookup < instrument, 'every learner control outranks audit tooling');

  // The auto-fit grid is what made thirteen controls look equally important.
  assert.match(block, /\.lesson-shell2__modern-toolbar \{[\s\S]*?display: flex;/);
  assert.match(block, /\.lesson-shell2__modern-toolbar \{[\s\S]*?grid-template-columns: none;/);
});

test('progress is reported exactly once in the widescreen presentation', async () => {
  const {readFile} = await import('node:fs/promises');
  const css = await readFile(new URL('../app/globals.css', import.meta.url), 'utf8');
  const widescreen = css
    .split('}')
    .filter((rule) => rule.includes("[data-host-presentation='modern-wide']"));
  assert.ok(widescreen.length > 0, 'no widescreen rules found');

  const showsBarProgress = widescreen.some((rule) =>
    rule.includes('modern-completion') &&
    /display:\s*(?:grid|flex|block|inline-flex)/.test(rule));
  const hidesSessionBar = widescreen.some((rule) =>
    rule.includes('session-bar') && /display:\s*none/.test(rule));

  // The two must move together. Showing the bar meter while the session bar
  // still reports progress is the duplication this presentation removes;
  // hiding the session bar without the bar meter loses progress entirely.
  assert.equal(
    showsBarProgress,
    hidesSessionBar,
    'the control-bar meter and the hidden session bar must be introduced together',
  );
  assert.ok(showsBarProgress, 'the widescreen bar must carry the progress meter');
});

test('reading support keeps a reading measure instead of the plane width', async () => {
  const {readFile} = await import('node:fs/promises');
  const css = await readFile(new URL('../app/globals.css', import.meta.url), 'utf8');
  const rule = css
    .split('}')
    .find((candidate) =>
      candidate.includes("[data-host-presentation='modern-wide']") &&
      candidate.includes('lesson-shell2__learning-support') &&
      candidate.includes('max-width'));
  assert.ok(rule, 'the widescreen support region must bound its measure');
  assert.match(rule!, /max-width:\s*\d+ch/);
});

test('a page focus area narrows the plane on both axes', () => {
  const plane = wholeLessonContentPlane({
    stage: AUTHORED_STAGE,
    headerHeight: 0,
    footerHeight: 0,
    focusArea: {left: 71, top: 83, width: 676, height: 399},
  });
  assert.equal(plane.width, 676);
  assert.equal(plane.height, 399);
  assert.equal(plane.left, 71);
  assert.equal(plane.top, 83);
  // The full stage, in plane units, must land back on its authored size and
  // the plane's corner on the declared focus corner.
  assert.ok(Math.abs(plane.stageWidthPercent / 100 * plane.width - 800) < 1e-9);
  assert.ok(Math.abs(plane.stageHeightPercent / 100 * plane.height - 600) < 1e-9);
  assert.ok(Math.abs(-plane.stageLeftPercent / 100 * plane.width - 71) < 1e-9);
  assert.ok(Math.abs(-plane.stageTopPercent / 100 * plane.height - 83) < 1e-9);
});

test('without a focus area the plane keeps the full stage width', () => {
  const plane = wholeLessonContentPlane({
    stage: AUTHORED_STAGE,
    headerHeight: 109,
    footerHeight: 76,
  });
  assert.equal(plane.left, 0);
  assert.equal(plane.stageWidthPercent, 100);
  assert.equal(plane.stageLeftPercent, 0);
});

test('a focus area outside the content band is rejected', () => {
  const base = {stage: AUTHORED_STAGE, headerHeight: 109, footerHeight: 76};
  // Reaches into the header band.
  assert.throws(() => wholeLessonContentPlane({
    ...base, focusArea: {left: 0, top: 100, width: 800, height: 200},
  }));
  // Reaches into the footer band.
  assert.throws(() => wholeLessonContentPlane({
    ...base, focusArea: {left: 0, top: 200, width: 800, height: 400},
  }));
  // Past the right edge of the stage.
  assert.throws(() => wholeLessonContentPlane({
    ...base, focusArea: {left: 200, top: 200, width: 700, height: 100},
  }));
  assert.throws(() => wholeLessonContentPlane({
    ...base, focusArea: {left: 0, top: 200, width: 0, height: 100},
  }));
});

test('only the measured G3 L2 pages declare a focus area', () => {
  const descriptor = buildG3L2WholeLessonPlayerDescriptor();
  assert.ok(descriptor);
  const focused = descriptor.pages.filter((page) => page.focusArea);
  assert.deepEqual(
    focused.map((page) => page.animationId).sort(),
    [
      ...['002', '003', '004', '005']
        .map((ordinal) => `course-g03-l02-rw-${ordinal}`),
      ...[
        '002', '003', '004', '005', '006', '007', '008',
        '009', '010', '011', '012', '013', '014',
      ].map((ordinal) => `course-g03-l02-vb-${ordinal}`),
      ...Array.from(
        {length: 31},
        (_, index) => `course-g03-l02-in-${String(index + 2).padStart(3, '0')}`,
      ),
      ...Array.from(
        {length: 9},
        (_, index) => `course-g03-l02-ti-${String(index + 2).padStart(3, '0')}`,
      ),
      'course-g03-l02-gs-002',
      'course-g03-l02-gs-003',
      'course-g03-l02-ir-001-87689b4b',
      'course-g03-l02-fq-001',
      'course-g03-l02-fq-002',
      'course-g03-l02-fq-003',
      ...Array.from(
        {length: 7},
        (_, index) => `course-g03-l02-ts-${String(index + 2).padStart(3, '0')}`,
      ),
    ].sort(),
  );
  // Every page of a section shares one rectangle, so text keeps one size.
  for (const section of ['IR', 'RW', 'VB', 'IN', 'TI', 'GS', 'TS', 'FQ']) {
    const areas = new Set(
      focused
        .filter((page) => page.sectionCode === section)
        .map((page) => JSON.stringify(page.focusArea)),
    );
    assert.equal(areas.size, 1, section);
  }
  // Every page of the lesson now has a measured focus area.
  assert.equal(focused.length, descriptor.pages.length);
  for (const page of focused) {
    // Each declared area must be acceptable to the plane calculation.
    wholeLessonContentPlane({
      stage: AUTHORED_STAGE,
      headerHeight: 0,
      footerHeight: 0,
      focusArea: page.focusArea,
    });
  }
  for (const other of [
    G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR,
    G5_L4_WHOLE_LESSON_PLAYER_DESCRIPTOR,
  ]) {
    assert.ok(other);
    assert.equal(other.pages.some((page) => 'focusArea' in page && page.focusArea), false);
  }
});
