import React from 'react';
import {createRoot} from 'react-dom/client';
import type {AnimationRendererProps} from '../../../../packages/demos/src/contract';
import {createMemoryOnlyLessonHost} from '../../../../packages/demos/src/lesson-host-contract';
import {CourseG04L10In008Renderer} from '../../../../packages/demos/src/modules/course-g04-l10-in-008';
import {CourseG04L10In016Renderer} from '../../../../packages/demos/src/modules/course-g04-l10-in-016';
import {CourseG04L10Vb006Renderer} from '../../../../packages/demos/src/modules/course-g04-l10-vb-006';
import {CourseG04L10Vb007Renderer} from '../../../../packages/demos/src/modules/course-g04-l10-vb-007';

const definitions = {
  'course-g04-l10-vb-006': {Renderer: CourseG04L10Vb006Renderer, frame: 62, frameDomain: 'sprite-213'},
  'course-g04-l10-vb-007': {Renderer: CourseG04L10Vb007Renderer, frame: 61, frameDomain: 'sprite-204'},
  'course-g04-l10-in-008': {Renderer: CourseG04L10In008Renderer, frame: 52, frameDomain: 'sprite-210'},
  'course-g04-l10-in-016': {Renderer: CourseG04L10In016Renderer, frame: 57, frameDomain: 'sprite-209'},
};
type Id = keyof typeof definitions;
type Update = Partial<AnimationRendererProps> & {generation?: number; hostAvailable?: boolean};
const root = createRoot(document.getElementById('review-renderer')!);
let epoch = 0;
let id: Id;
let generation = 0;
let hostAvailable = true;
let props: AnimationRendererProps;
let host: ReturnType<typeof createMemoryOnlyLessonHost>;
const events: Array<{generation: number; request: unknown; status: string}> = [];
const handlers = new Map<number, NonNullable<AnimationRendererProps['onLessonHostRequest']>>();
function handlerFor(current: number) {
  if (!handlers.has(current)) handlers.set(current, (request) => {
    const decision = host.dispatch(request);
    events.push({generation: current, request, status: decision.status});
    return decision;
  });
  return handlers.get(current)!;
}
function render() {
  const {Renderer} = definitions[id];
  root.render(<div key={epoch} data-review-generation={generation}>
    <Renderer {...props} onLessonHostRequest={hostAvailable ? handlerFor(generation) : undefined} />
  </div>);
}
Object.assign(window, {reviewPractice: {
  mount(next: Id, capabilities = true) {
    id = next; epoch++; generation = 0; hostAvailable = true; events.length = 0; handlers.clear();
    host = createMemoryOnlyLessonHost({releaseId: 'isolated-feedback-review', releaseMemberIds: [id],
      currentAnimationId: id, enabledCapabilities: capabilities ? ['audio', 'glossary', 'practice-feedback'] : ['glossary']});
    const {frame, frameDomain} = definitions[id];
    props = {frame, frameDomain, scenario: 'source-static-frame', lang: 'en', uiLanguage: 'en', seed: 0,
      audioEnabled: true, replay: 0, pageInteractionCompanionTargetId: 'review-companion'};
    render();
  },
  update(update: Update) {
    const {generation: nextGeneration, hostAvailable: available, ...nextProps} = update;
    if (nextGeneration !== undefined) generation = nextGeneration;
    if (available !== undefined) hostAvailable = available;
    props = {...props, ...nextProps}; render();
  },
  events: () => events.slice(),
  snapshot: () => host.snapshot(),
  unmount: () => root.render(null),
}});
