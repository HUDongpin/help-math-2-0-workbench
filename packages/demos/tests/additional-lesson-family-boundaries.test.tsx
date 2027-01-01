import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import test from 'node:test';
import g3fq from '../src/modules/course-g03-l02-fq-003';
import g3in from '../src/modules/course-g03-l02-in-022';
import g5fq from '../src/modules/course-g05-l03-fq-001';
import type {AnimationModule,RuntimeContext} from '../src/contract';

const families=[g3fq,g3in,g5fq];
for(const candidate of families) {
 test(`${candidate.key} frame normalization and current drawing state remain deterministic`,()=>{
  const animationModule=candidate as AnimationModule;
  const frameDomain=animationModule.runtime!.defaultFrameDomain;
  const scenario=animationModule.defaultScenarioByFrameDomain![frameDomain];
  const context=(frame:number):RuntimeContext=>({frame,frameDomain,lang:'en',scenario,seed:7});
  for(const frame of [Number.NaN,Number.POSITIVE_INFINITY,-2,0,1,1.9,Number.MAX_SAFE_INTEGER]) {
   const state=animationModule.getFrameState(frame,context(frame)) as {frame:number;status:string;interactiveControlsEnabled:boolean;sourceHostBehaviorResolved:boolean;naturalRuntimeEstablished:boolean;audioRendered:boolean};
   assert.ok(Number.isInteger(state.frame)&&state.frame>=1&&state.frame<=animationModule.movie.frameCount);
   assert.deepEqual(state,animationModule.getFrameState(frame,context(frame)));
   assert.equal(state.interactiveControlsEnabled,false);assert.equal(state.sourceHostBehaviorResolved,false);
   assert.equal(state.naturalRuntimeEstablished,false);assert.equal(state.audioRendered,false);
  }
  assert.equal(animationModule.transport?.mode,'visual-frame-inspector');
 });
 test(`${candidate.key} unsupported Spanish, root and unknown scenarios stay blocked without assessment controls`,()=>{
  const animationModule=candidate as AnimationModule;
  const frameDomain=animationModule.runtime!.defaultFrameDomain;
  const scenario=animationModule.defaultScenarioByFrameDomain![frameDomain];
  for(const override of [{lang:'es' as const},{frameDomain:'root',scenario:animationModule.defaultScenarioByFrameDomain!.root},{scenario:'unknown-fixture-scenario'}]) {
   const props={frame:1,frameDomain,lang:'en' as const,scenario,seed:0,...override};
   const state=animationModule.getFrameState(1,props) as {status:string;blocker:string|null};
   assert.equal(state.status,'blocked');assert.ok(state.blocker);
   const markup=renderToStaticMarkup(createElement(animationModule.Renderer,{...props,state}));
   assert.match(markup,/data-canvas-status="blocked"/);
   assert.doesNotMatch(markup,/<canvas|<audio|<button/);
  }
 });
}
