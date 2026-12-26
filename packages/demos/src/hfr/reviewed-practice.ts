import {MovieClip, type Runtime} from './display';
import type {HostCall} from './types';
import {isReviewedPracticeHold, type MathLanguage} from './math-corrections';
import {reviewedPage} from './math-review-pages';
import {selectHostFeedback} from '../g678-advanced-manual/host-feedback-selector';

// The UI invokes these calls only for the local, verified lesson profile.
// The active overlay belongs to a particular instance, not to an animation ID.
const practiceHolds = new WeakMap<MovieClip, number>();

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

// Source handlers decide whether the chosen answer is correct. Preserve the
// original popup, retry counter, Close action and worked-solution timeline.
export function reviewedPracticeCall(rt: Runtime, digest: string, call: HostCall, lang: MathLanguage) {
  if (rt.tickCount !== call.tick || call.args.length) return;
  const page = reviewedPage(rt.page, digest);
  if (!page?.practice) return;
  const main = rt.page_.childByName('animation');
  if (!(main instanceof MovieClip) || main.charId !== page.sprite ||
      main.playing || rt.Global.get('quizSection') !== true) return;
  const practice = page.practice.hold === main.frame ? page.practice :
    page.practice.following?.find(q => q.hold === main.frame);
  if (!practice) return;
  const buttons = practice.buttons.map((_, i) => main.childByName('AnsBtn' + (practice.buttonNumbers?.[i] ?? i + 1)));
  if (buttons.some((b, i) => b?.charId !== practice.buttons[i] || b.removed))
    throw Error('MATH_PRACTICE_BUTTON_MISMATCH');
  const kind = call.kind;
  if (kind === 'shell.disableQuizButton' || kind === 'shell.enableQuizButton') {
    practiceHolds.set(main, practice.hold);
    for (const b of buttons) b!.set('enabled', kind === 'shell.enableQuizButton');
    return;
  }
  const right = kind === 'shell.showRightFeed';
  if (!right && kind !== 'shell.showWrongFeed') return;
  if (reviewedFeedbackActive(main) || buttons.some(b => b!.get('enabled') !== false)) return;
  const clips = right ? practice.right : practice.wrong;
  const selected = selectHostFeedback(right ? 'right' : 'wrong', Math.floor(rt.random() * clips.length));
  const target = main.childByName(selected.instanceName);
  if (!(target instanceof MovieClip) || target.charId !== clips[selected.branchIndex - 1] ||
      target.frame !== 1 || target.playing) throw Error('MATH_FEEDBACK_CLIP_MISMATCH');
  if (!right) {
    const retry = rt.Global.get('quizTryCount') === 0;
    const suffix = retry ? (lang === 'es' ? ' Inténtalo de nuevo.' : ' Try again.') : '';
    rt.Global.set('WrongFeed', practice[lang] + suffix);
  }
  rt.shell.set('intMc_Name', selected.branchIndex);
  target.set('_visible', true);
  target.gotoCmd(2, true);
  return {type: 'record-practice-feedback' as const, interactionId: rt.page.placement.animationId,
    outcome: right ? 'correct' as const : 'incorrect' as const,
    branchIndex: selected.branchIndex, branchCount: selected.cardinality};
}
