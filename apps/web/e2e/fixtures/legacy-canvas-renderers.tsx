import React from 'react';
import {createRoot} from 'react-dom/client';
import {CourseG03L01Ts008Renderer} from '../../../../packages/demos/src/modules/course-g03-l01-ts-008';
import {CourseG03L06Ti001Renderer} from '../../../../packages/demos/src/modules/course-g03-l06-ti-001';
import {getCourseG03L01Ts008FrameState} from '../../../../packages/demos/src/timelines/course-g03-l01-ts-008';
import {getCourseG03L06Ti001FrameState} from '../../../../packages/demos/src/timelines/course-g03-l06-ti-001';

const root=createRoot(document.getElementById('review-renderer')!);
let epoch=0;
const mount=(id:string,count=1)=>{
 const ts=id==='course-g03-l01-ts-008';
 const state=ts?getCourseG03L01Ts008FrameState(1,{lang:'en',seed:0,scenario:'source-drawing-default'}):getCourseG03L06Ti001FrameState(1,{lang:'en',seed:0,scenario:'sound-from-seed'});
 Object.assign(window,{reviewCanvasContext:{frameDomain:state.frameDomain,rootFrame:state.rootFrame}});
 const Renderer=ts?CourseG03L01Ts008Renderer:CourseG03L06Ti001Renderer;
 root.render(<React.Fragment key={++epoch}>{Array.from({length:count},(_,i)=><Renderer key={i} frame={1} lang="en" seed={0} scenario={state.scenario}/>)}</React.Fragment>);
};
Object.assign(window,{reviewLegacyRenderer:{mount,unmount(){root.render(null);}}});
