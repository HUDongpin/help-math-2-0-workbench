import React from 'react';
import {createRoot} from 'react-dom/client';
import {CourseG04L01Ir001Renderer} from '../../../../packages/demos/src/modules/course-g04-l01-ir-001';
import {CourseG04L09Gs002Renderer} from '../../../../packages/demos/src/modules/course-g04-l09-gs-002';
import {CourseG05L13Rw002Renderer} from '../../../../packages/demos/src/modules/course-g05-l13-rw-002';
const root=createRoot(document.getElementById('review-renderer')!);
let epoch=0;
const definitions={
 'course-g04-l01-ir-001':{Renderer:CourseG04L01Ir001Renderer,frameDomain:'sprite-58',scenario:'sound-from-seed'},
 'course-g04-l09-gs-002':{Renderer:CourseG04L09Gs002Renderer,frameDomain:'sprite-787',scenario:'source-drawing-lead-in'},
 'course-g05-l13-rw-002':{Renderer:CourseG05L13Rw002Renderer,frameDomain:'sprite-334',scenario:'default'}
};
function render(id:keyof typeof definitions,count:number,frame:number){
 const {Renderer,frameDomain,scenario}=definitions[id];Object.assign(window,{reviewCanvasContext:{frameDomain,rootFrame:6}});
 root.render(<React.Fragment key={epoch}>{Array.from({length:count},(_,i)=><Renderer key={i} frame={frame} frameDomain={frameDomain} lang="en" seed={0} scenario={scenario}/>)}</React.Fragment>);
}
Object.assign(window,{reviewCustomRenderer:{mount(id:keyof typeof definitions,count=1){++epoch;render(id,count,1);},update(id:keyof typeof definitions,frame:number){render(id,1,frame);},unmount(){root.render(null);}}});
