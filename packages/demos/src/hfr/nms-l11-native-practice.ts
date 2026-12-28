import {P009_PRACTICE_ID, P010_PRACTICE_ID, type NativePracticeSupport} from './nms-l11-practice-ids';
import * as p009 from './nms-l11-p009-practice-support';
import * as p010 from './nms-l11-p010-practice-support';

// Source tests and non-release profiles may import generated pages directly.
// Keep their practice bindings synchronous without a build alias.
export function readHfrNativePractice(id: string): NativePracticeSupport | undefined {
  if (id === P009_PRACTICE_ID) return p009;
  if (id === P010_PRACTICE_ID) return p010;
}

export const prepareHfrNativePractice: (id: string) => Promise<void> | undefined = () => undefined;
