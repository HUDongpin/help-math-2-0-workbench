// Every shared lesson needs this player. Bundle it with the shared route so
// its download can overlap hydration. Individual page programs stay lazy.
import './hfr/module';
import {prepareCanvasGlossary} from './hfr/canvas-glossary-catalog';
import {prepareHfrNativePractice} from './hfr/nms-l11-native-practice';
import type {AnimationModule} from './contract';
import {sharedLessons} from './registry.openings.generated';

export type {AnimationModuleLoader} from './registry-metadata.generated';
export type {AnimationModule, AnimationRendererProps} from './contract';

/** Grades 6-8 pages. Empty in every build without an explicit Grades 6-8 profile. */
export const registeredLocalOnlyAnimationKeys = Object.freeze(
  Object.entries(sharedLessons).flatMap(([lesson, {count}]) =>
    Array.from({length: count}, (_, index) => lesson + '-p' + String(index + 1).padStart(3, '0')),
  ),
);

const registered = new Set(registeredLocalOnlyAnimationKeys);

export function hasLocalOnlyAnimationModule(key: string): boolean {
  return registered.has(key);
}

export async function loadLocalOnlyAnimationModule(
  key: string,
): Promise<AnimationModule | undefined> {
  if (!hasLocalOnlyAnimationModule(key)) return undefined;
  let animationModule: AnimationModule;
  if (key.endsWith('-p001')) {
    animationModule = (await sharedLessons[key.slice(0, -5)].open()).default;
  } else {
    // Resolve the page's static controls in parallel with the registry.
    // Its factory binds the verified definitions synchronously.
    const [registry] = await Promise.all([
      import('./registry.local-only.generated'),
      prepareCanvasGlossary(key),
      prepareHfrNativePractice(key),
    ]);
    animationModule = (await registry.localOnlyAnimationModuleLoaders[key]()).default;
  }
  return Object.freeze({...animationModule, maturity: 'private-current-js' as const});
}
