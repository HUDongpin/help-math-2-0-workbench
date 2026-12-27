// Every shared lesson needs this player. Bundle it with the shared route so
// its download can overlap hydration. Individual page programs stay lazy.
import './hfr/module';
import {prepareCanvasGlossary} from './hfr/canvas-glossary-catalog';
import type {AnimationModule} from './contract';
import {localOnlyAnimationModuleLoaders} from './registry.local-only.generated';

export type {AnimationModuleLoader} from './registry-metadata.generated';
export type {AnimationModule, AnimationRendererProps} from './contract';

/** Grades 6-8 pages. Empty in every build without an explicit Grades 6-8 profile. */
export const registeredLocalOnlyAnimationKeys = Object.freeze(
  Object.keys(localOnlyAnimationModuleLoaders),
);

export function hasLocalOnlyAnimationModule(key: string): boolean {
  return Object.hasOwn(localOnlyAnimationModuleLoaders, key);
}

export async function loadLocalOnlyAnimationModule(
  key: string,
): Promise<AnimationModule | undefined> {
  if (!hasLocalOnlyAnimationModule(key)) return undefined;
  // The wrapper binds its source metadata synchronously when it is imported.
  const ready = prepareCanvasGlossary(key);
  if (ready) await ready;
  const {default: animationModule} = await localOnlyAnimationModuleLoaders[key]();
  return Object.freeze({...animationModule, maturity: 'private-current-js' as const});
}
