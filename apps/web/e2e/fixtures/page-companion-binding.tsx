import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import vb006 from '../../../../packages/demos/src/modules/course-g04-l11-vb-006';
import vb007 from '../../../../packages/demos/src/modules/course-g04-l11-vb-007';
import {createCourseG04L11Vb006OrderedPairCandidate} from '../../../../packages/demos/src/modules/course-g04-l11-vb-006-ordered-pair-candidate';
import {createCourseG04L11Vb007OrderedPairPracticeCandidate} from '../../../../packages/demos/src/modules/course-g04-l11-vb-007-ordered-pair-practice-candidate';

// Real pedagogical controls and source metadata; the empty visual layer keeps
// this DOM-host ownership fixture independent of asset/fidelity acceptance.
const BlankVisual = () => <div data-fixture-visual="isolated" />;
const candidates = {
  'vb-006': createCourseG04L11Vb006OrderedPairCandidate({Renderer: BlankVisual,
    movie: vb006.movie, module: vb006, sourceContract: {}}),
  'vb-007': createCourseG04L11Vb007OrderedPairPracticeCandidate({Renderer: BlankVisual,
    movie: vb007.movie, module: vb007, sourceContract: {}}),
};
function Fixture() {
  const [mounted, setMounted] = useState(true);
  const family = new URLSearchParams(location.search).get('family') === 'vb-007' ? 'vb-007' : 'vb-006';
  const Renderer = candidates[family].Renderer;
  return <><button onClick={() => setMounted(false)}>Unmount fixture</button>
    {mounted ? <Renderer frame={family === 'vb-006' ? 430 : 69}
      frameDomain={family === 'vb-006' ? 'sprite-85' : 'sprite-254'}
      scenario="source-static-frame" seed={0} lang="en" replay={0}
      pageInteractionCompanionTargetId="fixture-companion" /> : null}</>;
}
createRoot(document.getElementById('fixture-root')!).render(<Fixture />);
