// Keep all of this page's native practice consumers on the same bindings.
export { P010Product as Product } from './nms-l11-p010-product';
export { P010NativePractice as PracticeView } from './nms-l11-p010-native-practice';
export { P010_NATIVE as native } from './nms-l11-p010-native-binding';
export {
  P010_NATIVE_BINDING as binding,
  isP010NativeCurrent as isCurrent,
  p010NativeSnapshot as getSnapshot,
  suppressP010Native as suppressText,
} from './nms-l11-p010-native';
export { settleP010ReducedMotion as settleReducedMotion } from './nms-l11-p010-reduced-motion';

export const kind = 'p010' as const;
