import {ASFunction, ASObject} from './avm';
import type {Runtime} from './display';

interface PageBinding { sha256: string; uiObject: number; border: number; rectangle: number; custom: number | null }
const pageBindings = new Map<string, PageBinding>([
  ['shared-geo001-l02-p027', {
    sha256: '7027f8cbb9a6dbba728fa6b4508f1705e11e1d9dac84f4231d31a64c3fef4f2a',
    uiObject: 36, border: 45, rectangle: 46, custom: null,
  }],
  ['shared-dat001-l02-p038', {
    sha256: 'd530ca0a5a4f4450098cd65dec5085b0ae87972d08a8a2d10c7e9402763c4376',
    uiObject: 198, border: 207, rectangle: 208, custom: 211,
  }],
]);

interface Linkage {
  name: string;
  previous: ASFunction | undefined;
  owned: ASFunction[];
}
interface Registration {
  page: string;
  mx: ASObject;
  registry: ASObject;
  linkages: Linkage[];
}

// Replay restores the same mx, SkinElement and linkage identities. Only host
// ownership lives outside the AVM object graph.
const installations = new WeakMap<Runtime, Registration>();

function retire(runtime: Runtime, registration: Registration): void {
  if (runtime.Global.get('mx') !== registration.mx ||
      runtime.Global.get('skinRegistry') !== registration.registry ||
      registration.linkages.some(({name, previous, owned}) => {
        const active = runtime.registeredClasses.get(name);
        return active !== previous && !owned.some(klass => active === klass);
      })) {
    throw new Error('HFR_MX_SKIN_REGISTRATION_OWNERSHIP_CHANGED');
  }
  for (const {name, previous} of registration.linkages) {
    if (previous) runtime.registeredClasses.set(name, previous);
    else runtime.registeredClasses.delete(name);
  }
  runtime.Global.delete('mx');
  runtime.Global.delete('skinRegistry');
  installations.delete(runtime);
}

/**
 * Local diagnostic support for the exact two SWF6 registration sequences.
 * The observed scenes do not construct these component classes. Construction
 * fails closed until there is source evidence for their component behavior.
 */
export function prepareMxSkinRegistration(runtime: Runtime): void {
  const {placement, source, exports, root} = runtime.page;
  const bound = pageBindings.get(placement.animationId);
  const current = installations.get(runtime);
  if (current) {
    if (current.page === placement.animationId && bound?.sha256 === source.sha256) return;
    retire(runtime, current);
  }
  if (!bound || bound.sha256 !== source.sha256) return;

  const symbols: [string, number][] = [
    ['UIObject', bound.uiObject], ['Border', bound.border], ['RectBorder', bound.rectangle],
  ];
  if (bound.custom !== null) symbols.push(['CustomBorder', bound.custom]);
  if (source.swfVersion !== 6 || symbols.some(([name, id]) => exports[name] !== id ||
      !root.frames[0]?.some(tag => tag.op === 'init' && tag.sprite === id && tag.script === 'init_sprite' + id))) {
    throw new Error('HFR_MX_SKIN_SOURCE_BINDING_CHANGED');
  }
  if (runtime.Global.hasOwn('mx') || runtime.Global.get('mx') !== undefined ||
      runtime.Global.hasOwn('skinRegistry') || runtime.Global.get('skinRegistry') !== undefined) {
    throw new Error('HFR_MX_SKIN_REGISTRATION_NAMESPACE_OCCUPIED');
  }

  const object = () => new ASObject(runtime, runtime.ObjectProto);
  const linkageClass = (qualified: string, base: ASObject, name?: string) => {
    const klass = new ASFunction(runtime, {
      name: name ?? 'SkinElement', params: [],
      native() { throw new Error('HFR_MX_SKIN_CONSTRUCTOR_UNIMPLEMENTED: ' + qualified); },
    });
    klass.get('prototype').proto = base;
    if (name) klass.define('symbolName', name).define('symbolOwner', klass);
    return klass;
  };
  const mx = object(), core = object(), skins = object(), halo = object(), registry = object();
  const skinElement = linkageClass('mx.skins.SkinElement', runtime.MovieClipProto);
  const uiObject = linkageClass('mx.core.UIObject', runtime.MovieClipProto, 'UIObject');
  const border = linkageClass('mx.skins.Border', uiObject.get('prototype'), 'Border');
  const rectangle = linkageClass('mx.skins.RectBorder', border.get('prototype'), 'RectBorder');
  const haloRectangle = linkageClass('mx.skins.halo.RectBorder', rectangle.get('prototype'), 'RectBorder');
  const linkages: Linkage[] = [
    {name: 'uiobject', previous: runtime.registeredClasses.get('uiobject'), owned: [uiObject]},
    {name: 'border', previous: runtime.registeredClasses.get('border'), owned: [border]},
    {name: 'rectborder', previous: runtime.registeredClasses.get('rectborder'), owned: [rectangle, haloRectangle]},
  ];
  if (bound.custom !== null) {
    const custom = linkageClass('mx.skins.CustomBorder', border.get('prototype'), 'CustomBorder');
    skins.define('CustomBorder', custom);
    linkages.push({name: 'customborder', previous: runtime.registeredClasses.get('customborder'), owned: [custom]});
  }

  // SkinElement.as delegates to Object.registerClass before marking the
  // linkage in the AVM skinRegistry object.
  skinElement.define('registerElement', new ASFunction(runtime, {
    name: 'registerElement', params: [{name: 'name', reg: 0}, {name: 'className', reg: 0}],
    native(_receiver, [name, klass]) {
      if (runtime.Global.get('skinRegistry') !== registry)
        throw new Error('HFR_MX_SKIN_REGISTRATION_OWNERSHIP_CHANGED');
      runtime.callMethod(runtime.Global.get('Object'), 'registerClass',
        [name, runtime.equals2(klass, undefined) ? skinElement : klass], null);
      registry.set(runtime.toStr(name), true);
    },
  }));
  core.define('UIObject', uiObject);
  halo.define('RectBorder', haloRectangle);
  skins.define('SkinElement', skinElement).define('Border', border).define('RectBorder', rectangle).define('halo', halo);
  mx.define('core', core).define('skins', skins);
  runtime.Global.define('mx', mx).define('skinRegistry', registry);
  installations.set(runtime, {page: placement.animationId, mx, registry, linkages});
}
