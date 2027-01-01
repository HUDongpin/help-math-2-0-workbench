import assert from 'node:assert/strict';
import test from 'node:test';
import {loadAnimationModule} from '@helpmath/demos/animation-registry';
import {playbackReachedEnd} from '../components/animation-runtime';

for (const key of ['course-g04-l10-in-008','course-g04-l10-in-016',
  'course-g04-l10-vb-006','course-g04-l10-vb-007','course-g04-l11-fq-003']) {
  test(`${key} reports completion only after its activity, including reduced motion`,async () => {
    const animationModule=await loadAnimationModule(key);
    assert.ok(animationModule);
    assert.equal(animationModule.completionMode,'activity');
    const playback={captureFrame:undefined,completionMode:animationModule.completionMode,
      fps:animationModule.movie.fps,frame:animationModule.playbackEndFrame ?? animationModule.movie.frameCount,
      playbackEndFrame:animationModule.playbackEndFrame ?? animationModule.movie.frameCount,
      reducedMotion:false,rendererDomainSupported:true};
    assert.equal(playbackReachedEnd(playback),false);
    assert.equal(playbackReachedEnd({...playback,reducedMotion:true}),false);
    assert.equal(playbackReachedEnd({...playback,activityComplete:true}),true);
    assert.equal(playbackReachedEnd({...playback,activityComplete:true,captureFrame:1}),false);
  });
}
