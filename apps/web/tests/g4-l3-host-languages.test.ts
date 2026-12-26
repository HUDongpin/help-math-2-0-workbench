import assert from 'node:assert/strict';
import test from 'node:test';
import {loadAnimationModule, type AnimationModule} from '@helpmath/demos/animation-registry';
import {createPlaybackContext, createRuntimeContext, resolveFrameDomain} from '@helpmath/demos/runtime';
import {G4_L3_LESSON, g4L3SourceVisualLanguage} from '../lib/g4-l3-lesson-navigation';

function firstState(animationModule: AnimationModule, lang: 'en' | 'es', query = {}) {
  const metadata = animationModule.runtime ?? animationModule.movie;
  const context = createRuntimeContext({ ...query, lang }, metadata, animationModule.scenarios, animationModule.defaultScenarioByFrameDomain);
  const domain = resolveFrameDomain(metadata, context.frameDomain);
  return animationModule.getFrameState(1, createPlaybackContext(context, 1, 0, domain)) as {
    status?: string;
    blocker?: string | null;
  };
}

test('each G4 L3 source renderer accepts the language selected by My Lesson', async () => {
  assert.equal(G4_L3_LESSON.pages.length, 39);
  const bilingual: string[] = [];
  for (const {animationId} of G4_L3_LESSON.pages) {
    const renderer = await loadAnimationModule(animationId);
    assert.ok(renderer, animationId);
    assert.equal(g4L3SourceVisualLanguage(animationId, 'en'), 'en');
    assert.equal(firstState(renderer, 'en').status, 'ready', animationId);
    const visual = g4L3SourceVisualLanguage(animationId, 'es');
    assert.equal(firstState(renderer, visual).status, 'ready', animationId);
    if (visual === 'es') bilingual.push(animationId);
    else assert.equal(firstState(renderer, 'es').blocker, 'spanish-visual-and-audio-unvalidated', animationId);
  }
  assert.deepEqual(bilingual, ['course-g04-l03-in-009']);
  assert.equal(g4L3SourceVisualLanguage('course-g04-l03-unknown', 'es'), 'es');
  assert.equal(g4L3SourceVisualLanguage('course-g04-l05-ir-001', 'es'), 'es');
});
