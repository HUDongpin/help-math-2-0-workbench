import {MovieClip, type Runtime} from './display';

export const GEO_L05_P035_DATUM_SHA = '91b9b15a89f28ad6186b8669ea5cf1630af288f4d35b49f0cb37b4c92bc655bb';

const wrongCues = [
  {id: 261, depth: 141, name: 'Mc_Wrong_Feed1'},
  {id: 295, depth: 183, name: 'Mc_Wrong_Feed2'},
  {id: 313, depth: 227, name: 'Mc_Wrong_Feed3'},
] as const;

/** Deliver IndexMI's named feedback for a trusted release of the original Src_1. */
export function withGeoL05P035WrongDrop<T>(runtime: Runtime, release: () => T): T {
  const page = runtime.page;
  if (page.placement.animationId !== 'shared-geo001-l05-p035' ||
      page.source.sha256 !== '4fb606474ace3a511f2e5b72412e20edcd751cd93a801be374485e4c28ff80c5' ||
      !runtime.mouse.down) return release();
  const main = runtime.page_.children.get(2);
  const actor = runtime.pressed;
  if (!(main instanceof MovieClip) || main.charId !== 579 || main.def !== runtime.page.dictionary[579] ||
      main.frame < 225 || main.frame > 265 || main.removed ||
      !(actor instanceof MovieClip) || actor !== main.children.get(89) || actor.charId !== 532 ||
      actor.name !== 'Src_1' || actor.removed || actor !== runtime.drag?.clip) return release();

  const previous = runtime.hostCb;
  const tick = runtime.tickCount;
  let stoppedDrag = false;
  let selected = false;
  const observe: NonNullable<Runtime['hostCb']> = call => {
    if (call.kind === 'stopDrag' && call.tick === tick && call.args.length === 0 && runtime.drag === null) {
      stoppedDrag = true;
    }
    if (stoppedDrag && !selected && call.kind === 'shell.showWrongFeed' && call.args.length === 0 &&
        call.tick === tick && runtime.drag === null && runtime.pressed === null &&
        runtime.page_.children.get(2) === main && !main.removed &&
        main.children.get(89) === actor && !actor.removed) {
      const cues = wrongCues.map(spec => {
        const cue = main.children.get(spec.depth);
        return cue instanceof MovieClip && cue.charId === spec.id && cue.name === spec.name &&
          cue.def === runtime.page.dictionary[spec.id] && !cue.removed && cue.frame === 1 && !cue.playing ? cue : null;
      });
      if (cues.every(cue => cue !== null)) {
        const cue = cues[Math.floor(runtime.random() * wrongCues.length)];
        if (cue) {
          selected = true;
          cue.set('_visible', true);
          runtime.callMethod(cue, 'gotoAndPlay', [2], null);
          cue.set('_x', 5);
          runtime.callMethod(runtime.Global.get('gSound'), 'setVolume', [runtime.Global.get('VolLevel')], null);
        }
      }
    }
    previous?.(call);
  };
  runtime.hostCb = observe;
  try {
    return release();
  } finally {
    if (runtime.hostCb === observe) runtime.hostCb = previous;
  }
}
