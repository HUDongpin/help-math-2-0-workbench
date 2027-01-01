import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import module0 from "./course-g04-l11-vb-004";
import module1 from "./course-g04-l11-vb-008";
import module2 from "./course-g04-l11-vb-009";
import module3 from "./course-g04-l11-vb-010";
import module4 from "./course-g04-l11-in-002";
import module5 from "./course-g04-l11-in-003";
import module6 from "./course-g04-l11-in-005";
import module7 from "./course-g04-l11-in-007";
import module8 from "./course-g04-l11-in-008";
import module9 from "./course-g04-l11-in-010";
import module10 from "./course-g04-l11-in-011";
import module11 from "./course-g04-l11-in-012";
import module12 from "./course-g04-l11-in-013";
const families = [
  {id:"vb-004", module:module0, domain:"sprite-71", frame:1},
  {id:"vb-008", module:module1, domain:"sprite-41", frame:1},
  {id:"vb-009", module:module2, domain:"sprite-60", frame:1},
  {id:"vb-010", module:module3, domain:"sprite-43", frame:1},
  {id:"in-002", module:module4, domain:"sprite-80", frame:1},
  {id:"in-003", module:module5, domain:"sprite-109", frame:1},
  {id:"in-005", module:module6, domain:"sprite-137", frame:647},
  {id:"in-007", module:module7, domain:"sprite-232", frame:66},
  {id:"in-008", module:module8, domain:"sprite-129", frame:1},
  {id:"in-010", module:module9, domain:"sprite-246", frame:191},
  {id:"in-011", module:module10, domain:"sprite-57", frame:1},
  {id:"in-012", module:module11, domain:"sprite-68", frame:1},
  {id:"in-013", module:module12, domain:"sprite-224", frame:49},
] as const;
for (const family of families) {
 test(`${family.id} Pause holds available native controls with Replay retained`,()=>{
  const html=renderToStaticMarkup(<family.module.Renderer frame={family.frame} frameDomain={family.domain}
   scenario="source-static-frame" lang="en" seed={0} paused />);
  const buttons=html.match(/<button[^>]*>[\s\S]*?<\/button>/gu) ?? [];
  const controls=buttons.filter(b=>!b.includes("Replay") && !b.includes('data-source-replay-parity="unvalidated"'));
  assert.ok(controls.length>0);
  // IN010 groups answers in a fieldset; verify its inherited disabled state separately.
  for(const button of controls.filter(b=>!b.includes("data-source-answer-control"))) assert.match(button,/disabled=""/u);
  if(family.id==="in-010") assert.match(html,/<fieldset[^>]*disabled=""/u);
 });
}
for (const [id,frame] of [["in-005",647],["in-007",66],["in-010",191],["in-013",49]] as const) {
 test(`${id} reduced motion enters the existing supported interaction`,()=>{
  const family=families.find(f=>f.id===id)!;
  assert.equal(family.module.reducedMotionFrame,frame);
  if(id!=="in-005")assert.equal(family.module.completionMode,"activity");
 });
}
