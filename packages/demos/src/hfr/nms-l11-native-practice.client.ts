import {
  isHfrNativePractice, P009_PRACTICE_ID, P010_PRACTICE_ID,
  type NativePracticeId, type NativePracticeSupport,
} from './nms-l11-practice-ids';

type PracticeLoaders = Readonly<Record<NativePracticeId, () => Promise<NativePracticeSupport>>>;

export function createHfrNativePracticeLoader(loaders: PracticeLoaders) {
  const loaded = new Map<NativePracticeId, NativePracticeSupport>();
  const loading = new Map<NativePracticeId, Promise<void>>();

  function prepareHfrNativePractice(id: string): Promise<void> | undefined {
    if (!isHfrNativePractice(id) || loaded.has(id)) return;
    const pending = loading.get(id);
    if (pending) return pending;
    const request = Promise.resolve().then(loaders[id]).then(support => {
      if (support.native.animationId !== id || support.binding.animationId !== id ||
          support.binding.sourceSwfSha256 !== support.native.sourceSha256 ||
          support.kind !== (id === P009_PRACTICE_ID ? 'p009' : 'p010')) {
        throw new Error('HFR_NATIVE_PRACTICE_BINDING_MISMATCH:' + id);
      }
      loaded.set(id, support);
    }).finally(() => loading.delete(id));
    loading.set(id, request);
    return request;
  }

  function readHfrNativePractice(id: string): NativePracticeSupport | undefined {
    if (!isHfrNativePractice(id)) return;
    const support = loaded.get(id);
    if (!support) throw new Error('HFR_NATIVE_PRACTICE_NOT_READY:' + id);
    return support;
  }

  return {prepareHfrNativePractice, readHfrNativePractice};
}

export const {prepareHfrNativePractice, readHfrNativePractice} = createHfrNativePracticeLoader({
  [P009_PRACTICE_ID]: () => import('./nms-l11-p009-practice-support'),
  [P010_PRACTICE_ID]: () => import('./nms-l11-p010-practice-support'),
});
