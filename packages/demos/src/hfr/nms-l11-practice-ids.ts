export const P009_PRACTICE_ID = 'shared-nms002-l11-p009';
export const P010_PRACTICE_ID = 'shared-nms002-l11-p010';

export type NativePracticeId = typeof P009_PRACTICE_ID | typeof P010_PRACTICE_ID;
export type NativePracticeSupport =
  | typeof import('./nms-l11-p009-practice-support')
  | typeof import('./nms-l11-p010-practice-support');

export function isHfrNativePractice(id: string): id is NativePracticeId {
  return id === P009_PRACTICE_ID || id === P010_PRACTICE_ID;
}
