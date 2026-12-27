// Keep all of this page's native practice consumers on the same bindings.
export { P009Product as Product } from './nms-l11-p009-product';
export { P009NativePractice as PracticeView } from './nms-l11-p009-native-practice';
export { P009_NATIVE as native } from './nms-l11-p009-native-binding';
export {
  P009_NATIVE_BINDING as binding,
  isP009NativeCurrent as isCurrent,
  p009NativeSnapshot as getSnapshot,
  suppressP009Native as suppressText,
} from './nms-l11-p009-native';
export { settleP009ReducedMotion as settleReducedMotion } from './nms-l11-p009-reduced-motion';

export const kind = 'p009' as const;
