import {ButtonObj, MovieClip, type DisplayObject, type Runtime} from './display';

const sourceSha256 = '7b289faaeec2430a33a45715a5579e4b7ac3dc63c63b2c4e16a09a885954b165';
const dataSha256 = '2b1c9141eae378f9d9b028a172f56215efb2be4ee47ee7dd767981a54499885a';
const openScript = 'button155_release';
const closeScript = 'button166_release';

export function isNmsL11P037HelpPage(key: string | undefined, source: string | undefined): boolean {
  return key === 'shared-nms002-l11-p037' && source === sourceSha256;
}

function sourceButton(button: DisplayObject | undefined, id: number, name: string, script: string): button is ButtonObj {
  if (!(button instanceof ButtonObj) || button.removed || button.charId !== id || button.name !== name) return false;
  const releases = (button.def.conds ?? []).filter((condition: {b0: number}) => condition.b0 & 8);
  return releases.length === 1 && releases[0].b0 === 8 && releases[0].b1 === 0 && releases[0].script === script;
}

function controls(runtime: Runtime, data: string | null) {
  if (data !== dataSha256 || !isNmsL11P037HelpPage(runtime.page.placement?.animationId, runtime.page.source?.sha256)) return null;
  const root = runtime.page_;
  const main = root?.children.get(3);
  if (!(main instanceof MovieClip) || root?.removed || root.frame !== 6 || main.removed || main.charId !== 279 ||
    main.name !== 'animation' || root.childByName('animation') !== main ||
    main.playing || runtime.Global.get('quizSection') !== true) return null;
  const depth = main.frame === 511 ? 183 : main.frame === 512 ? 224 : null;
  if (depth === null) return null;
  const help = main.children.get(177);
  const popup = main.children.get(depth);
  if (!sourceButton(help, 155, 'NMHBtn', openScript) || main.childByName('NMHBtn') !== help ||
    !(popup instanceof MovieClip) || popup.removed || popup.charId !== 172 ||
    popup.name !== 'Mc_Popup' || main.childByName('Mc_Popup') !== popup) return null;
  const close = popup.children.get(2);
  if (!sourceButton(close, 166, 'BtnClose', closeScript) || popup.childByName('BtnClose') !== close) return null;
  return {root, main, frame: main.frame, help, popup, close};
}

export function nmsL11P037HelpInput(runtime: Runtime, data: string | null, button: DisplayObject): boolean {
  const site = controls(runtime, data);
  return Boolean(site && (button === site.help || button === site.close));
}

/** Apply the same-course Help restore only to the live Help instance opened by a trusted gesture. */
export function createNmsL11P037HelpRelease() {
  let opened: (NonNullable<ReturnType<typeof controls>> & {runtime: Runtime}) | null = null;
  return (runtime: Runtime, data: string | null, button: DisplayObject, point: readonly [number, number],
    release: () => void, trustedPrimary: boolean): boolean => {
    const site = controls(runtime, data);
    if (!site || runtime.pressed !== button || runtime.topClickableAt(...point) !== button) return false;
    if (!trustedPrimary) {
      opened = null;
      return false;
    }
    if (button === site.help && !site.popup.visible && site.help.get('enabled') === true) {
      opened = null;
      release();
      const after = controls(runtime, data);
      if (after?.root === site.root && after.main === site.main && after.frame === site.frame &&
        after.popup === site.popup && after.help === site.help && after.popup.visible && after.help.get('enabled') === false) {
        opened = {...site, runtime};
      }
      return true;
    }
    if (button !== site.close || !opened || opened.runtime !== runtime || opened.root !== site.root ||
      opened.main !== site.main || opened.frame !== site.frame || opened.popup !== site.popup ||
      opened.help !== site.help || opened.close !== site.close || !site.popup.visible ||
      site.help.get('enabled') !== false || site.main.get('enableMC') !== undefined ||
      ['BtnStart', 'mcL1', 'mcL2', 'BtnRepeat'].some(name => site.main.get(name) !== undefined)) return false;

    const scripts = runtime.scripts;
    const original = scripts?.[closeScript];
    if (!scripts || !original) return false;
    const sourceReceiver = runtime.helpers.wrap(site.popup);
    opened = null;
    let dispatched = false;
    runtime.scripts = {...scripts, [closeScript]: (scope, receiver) => {
      if (dispatched || receiver !== sourceReceiver) {
        original(scope, receiver);
        return;
      }
      dispatched = true;
      site.popup.set('_visible', false);
      site.help.set('enabled', true);
    }};
    try {
      release();
    } finally {
      runtime.scripts = scripts;
    }
    return true;
  };
}
