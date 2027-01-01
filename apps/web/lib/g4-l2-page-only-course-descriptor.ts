import {fourths} from '../../../packages/demos/src/g4-l2-readings';
import {G4_L2_PAGE_ONLY_CURRENT_JS} from './g4-l2-page-only-current-js.generated';
import {buildSourceStaticPageOnlyCourseDescriptor} from
  './source-static-page-only-course-descriptor';

const descriptor =
  buildSourceStaticPageOnlyCourseDescriptor(G4_L2_PAGE_ONLY_CURRENT_JS);

// The original page repeats the preceding halves title. Both narrations
// divide the 16 squares into fourths. Keep the XML and placement unchanged.
export const G4_L2_PAGE_ONLY_COURSE_DESCRIPTOR = Object.freeze({
  ...descriptor,
  pages: Object.freeze(descriptor.pages.map(page => {
    if (page.placementId !== 'g04-l02-placement-027' ||
        page.animationId !== fourths.id ||
        page.source.assetId !== 'swf-' + fourths.source) return page;
    return Object.freeze({...page, labels: Object.freeze({
      en: Object.freeze({...page.labels.en, text: fourths.en, sourceStatus: 'reviewed-math-title' as const}),
      es: Object.freeze({...page.labels.es, text: fourths.es, sourceStatus: 'reviewed-math-title' as const}),
    })});
  })),
});
