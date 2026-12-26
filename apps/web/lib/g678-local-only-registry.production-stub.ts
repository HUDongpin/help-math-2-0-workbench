import type {AnimationModule} from '@helpmath/demos/animation-registry';

/** The default Grades 6-8 loader table (tsconfig.json paths). Only a Grades 6-8 profile build uses the real one. */
export const registeredLocalOnlyAnimationKeys = Object.freeze([]) as readonly string[];

export function hasLocalOnlyAnimationModule(_key: string): boolean {
  return false;
}

export async function loadLocalOnlyAnimationModule(
  _key: string,
): Promise<AnimationModule | undefined> {
  return undefined;
}
