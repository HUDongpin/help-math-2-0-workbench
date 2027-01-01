import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {CourseG04L11Vb005AxisPracticeRenderer} from '../../../../packages/demos/src/modules/course-g04-l11-vb-005-axis-practice-candidate';
import {CourseG04L11In009Renderer} from '../../../../packages/demos/src/modules/course-g04-l11-in-009';

import {CourseG04L11In005Renderer} from '../../../../packages/demos/src/modules/course-g04-l11-in-005';
import {CourseG04L11In007Renderer} from '../../../../packages/demos/src/modules/course-g04-l11-in-007';

import {CourseG04L11In010Renderer} from '../../../../packages/demos/src/modules/course-g04-l11-in-010';
import {CourseG04L11In013Renderer} from '../../../../packages/demos/src/modules/course-g04-l11-in-013';

function EarlyGlossaryFixture({id}:{id:'in-005'|'in-007'|'in-010'|'in-013'}) {
 const [frame,setFrame]=useState(id==='in-010'||id==='in-013'?1:20);
 const Renderer={'in-005':CourseG04L11In005Renderer,'in-007':CourseG04L11In007Renderer,'in-010':CourseG04L11In010Renderer,'in-013':CourseG04L11In013Renderer}[id];
 return <><button onClick={()=>setFrame(40)}>Advance host fixture</button>
 <Renderer frame={frame} frameDomain={{'in-005':'sprite-137','in-007':'sprite-232','in-010':'sprite-246','in-013':'sprite-224'}[id]}
 scenario="source-static-frame" seed={0} lang="en" /></>;
}

function InstructionFixture() {
  const [frame, setFrame] = useState(100);
  return <><button onClick={() => setFrame(200)}>Advance host fixture</button>
    <CourseG04L11In009Renderer frame={frame} frameDomain="sprite-288"
      scenario="source-static-frame" seed={0} lang="en" /></>;
}
function Fixture() {
  const [paused, setPaused] = useState(false);
  const [replay, setReplay] = useState(0);
  if (location.pathname === '/family/in-010') return <EarlyGlossaryFixture id="in-010"/>;
  if (location.pathname === '/family/in-013') return <EarlyGlossaryFixture id="in-013"/>;
  if (location.pathname === '/family/in-005') return <EarlyGlossaryFixture id="in-005"/>;
  if (location.pathname === '/family/in-007') return <EarlyGlossaryFixture id="in-007"/>;
  if (location.pathname === '/in009-instruction') return <InstructionFixture />;
  if (location.pathname === '/in009') return <CourseG04L11In009Renderer frame={407}
    frameDomain="sprite-288" scenario="source-static-frame" seed={0} lang="en" />;
  return <><header><button onClick={() => setPaused(p => !p)}>
    {paused ? 'Play fixture' : 'Pause fixture'}</button>
    <button onClick={() => setReplay(r => r + 1)}>Replay fixture</button></header>
    <CourseG04L11Vb005AxisPracticeRenderer key={replay} frame={102} frameDomain="sprite-101"
      scenario="source-static-axis-practice-candidate" seed={0} lang="en" paused={paused}
      replay={replay} onReplay={() => setReplay(r => r + 1)} /></>;
}
createRoot(document.getElementById('root')!).render(<Fixture />);
