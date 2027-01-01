import React from 'react';
import {createRoot} from 'react-dom/client';
import {CourseG03L06Fq002ReviewRenderer} from '../../../../packages/demos/src/modules/course-g03-l06-fq-002-review';
import {CourseG04L03In003Renderer} from '../../../../packages/demos/src/modules/course-g04-l03-in-003';
import {CourseG04L03In009Renderer} from '../../../../packages/demos/src/modules/course-g04-l03-in-009';
import {CourseG04L03Rw003Renderer} from '../../../../packages/demos/src/modules/course-g04-l03-rw-003';
const root=createRoot(document.getElementById('review-renderer')!);
let epoch=0;
const definitions={
 'course-g03-l06-fq-002-review':{Renderer:CourseG03L06Fq002ReviewRenderer,frameDomain:'sprite-1168',scenario:'default'},
 'course-g04-l03-in-003':{Renderer:CourseG04L03In003Renderer,frameDomain:'sprite-84',scenario:'source-static-frame'},
 'course-g04-l03-in-009':{Renderer:CourseG04L03In009Renderer,frameDomain:'sprite-200',scenario:'default'},
 'course-g04-l03-rw-003':{Renderer:CourseG04L03Rw003Renderer,frameDomain:'sprite-49',scenario:'source-static-frame'}
};
type Overrides={lang?:'en'|'es';frameDomain?:string;scenario?:string};
function render(id:keyof typeof definitions,count:number,frame:number,overrides:Overrides={}){
 const {Renderer,...defaults}=definitions[id];const {frameDomain,scenario}={...defaults,...overrides};
 Object.assign(window,{reviewCanvasContext:{frameDomain,rootFrame:frameDomain==='root'?frame:6}});
 root.render(<React.Fragment key={epoch}>{Array.from({length:count},(_,i)=><div key={i} data-review-instance={i}><Renderer frame={frame} frameDomain={frameDomain} lang={overrides.lang??'en'} seed={0} scenario={scenario}/></div>)}</React.Fragment>);
}
Object.assign(window,{reviewAdditionalRenderer:{mount(id:keyof typeof definitions,count=1,overrides:Overrides={}){++epoch;render(id,count,1,overrides);},update(id:keyof typeof definitions,frame:number,overrides:Overrides={}){render(id,1,frame,overrides);},unmount(){root.render(null);}}});
