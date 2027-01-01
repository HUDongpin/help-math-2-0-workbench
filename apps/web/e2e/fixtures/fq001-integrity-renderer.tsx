import React from 'react';
import {createRoot} from 'react-dom/client';
import {CourseG05L04Fq001Renderer} from '../../../../packages/demos/src/modules/course-g05-l04-fq-001';
const root=createRoot(document.getElementById('review-renderer')!);let epoch=0;
function render(frame:number,count=1,overrides:Record<string,string|number>={}){
 root.render(<React.Fragment key={epoch}>{Array.from({length:count},(_,i)=><CourseG05L04Fq001Renderer key={i} frame={frame} frameDomain="sprite-145" scenario="source-static-composite-prefix" lang="en" seed={7} requirementId="fq001-source-static-composite" traceId="fq001-en-prefix" entryStateSha256={'a'.repeat(64)} {...overrides}/>)}</React.Fragment>);
}
Object.assign(window,{reviewFq:{mount(frame=1,count=1,overrides:Record<string,string|number>={}){++epoch;render(frame,count,overrides);},update(frame:number){render(frame);},unmount(){root.render(null);}}});
