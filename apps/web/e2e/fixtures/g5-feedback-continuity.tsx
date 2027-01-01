import React from 'react';
import {createRoot} from 'react-dom/client';
import type {AnimationRendererProps} from '../../../../packages/demos/src/contract';
import {CourseG05L04Vb004Renderer} from '../../../../packages/demos/src/modules/course-g05-l04-vb-004';
import {COURSE_G05_L04_VB_004_INTERACTION_DOMAIN, COURSE_G05_L04_VB_004_INTERACTION_FRAME,
  COURSE_G05_L04_VB_004_INTERACTION_SCENARIO} from '../../../../packages/demos/src/timelines/course-g05-l04-vb-004-integers-drag-interaction';
const root = createRoot(document.getElementById('review-g5')!);
let epoch = 0;
let props: AnimationRendererProps;
function render() {
  root.render(<div key={epoch} data-review-language={props.uiLanguage}>
    <button id="review-outside-focus">Outside fixture control</button>
    <CourseG05L04Vb004Renderer {...props} />
  </div>);
}
Object.assign(window, {reviewG5: {
  mount() {
    epoch++; props = {frame: COURSE_G05_L04_VB_004_INTERACTION_FRAME, frameDomain: COURSE_G05_L04_VB_004_INTERACTION_DOMAIN,
      scenario: COURSE_G05_L04_VB_004_INTERACTION_SCENARIO, lang: 'en', uiLanguage: 'en', seed: 0, replay: 0}; render();
  },
  update(update: Partial<AnimationRendererProps>) {props = {...props, ...update}; render();},
}});
