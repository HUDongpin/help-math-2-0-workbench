import {MovieClip} from './display';
import type {ReviewedPage} from './math-review-pages';
import type {PageData} from './types';

// The shared quiz clock checks only the active runtime. These weak references
// let it do so without importing the reviewed page table and quiz content.
export const validatedPages = new WeakMap<PageData, ReviewedPage>();
export const practiceHolds = new WeakMap<MovieClip, number>();

// Some local Help buttons open their own clip without sending a shell call.
export function isReviewedPracticeHold(data: PageData, frame: number): boolean {
  const first = validatedPages.get(data)?.practice;
  return first?.hold === frame || !!first?.following?.some(item => item.hold === frame);
}

export function reviewedFeedbackActive(animation: MovieClip) {
  if (practiceHolds.get(animation) !== animation.frame &&
      !isReviewedPracticeHold(animation.rtx.page, animation.frame)) return false;
  // A few four-step pages also carry an offstage Mc_PopUp from a different
  // example. Resolve the same instance as the authored NMHBtn release.
  const page = animation.rtx.page.placement.animationId;
  const help = animation.childByName(page === 'shared-geo001-l01-p057' ? 'Mc_Popup1' :
    page === 'shared-geo001-l01-p045' || page === 'shared-geo001-l01-p046' ? 'protact1' : 'Mc_Popup');
  return Boolean(animation.sortedChildren().some(o => o instanceof MovieClip && o.visible &&
    (o === help || (o.frame > 1 && /^Mc_(?:Right|Wrong)_Feed[1-4]$/.test(o.name)))));
}
