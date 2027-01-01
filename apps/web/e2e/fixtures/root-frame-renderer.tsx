import React from 'react';
import {createRoot} from 'react-dom/client';
import {CourseG04L01Ir001Renderer} from '../../../../packages/demos/src/modules/course-g04-l01-ir-001';
const root=createRoot(document.getElementById('review-renderer')!);
Object.assign(window,{reviewRootFrame:{render(frame:number){root.render(<CourseG04L01Ir001Renderer frame={frame} frameDomain="root" lang="en" scenario="root-standalone" seed={0}/>);},unmount(){root.render(null);}}});
