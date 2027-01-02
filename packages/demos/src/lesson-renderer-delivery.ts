import variants from './lesson-renderers.json';

export function lessonRendererDelivery(assetSource: string, assetSha256: string | undefined) {
  if (process.env.HELP_MATH_1751_PUBLIC_PRODUCTION_BUILD !== 'current-js-1751-public-production-v1') return;
  // Some earlier page descriptors only supply the original path. The build
  // and proxy independently pin its digest. Never override a conflicting pin.
  const match = variants.find(({id, original}) =>
    (assetSha256 === undefined || assetSha256 === original) && assetSource === `/flash-assets/courses/${id}/canvas-renderer.js`);
  if (match) return {assetSource: `/lesson-renderers/${match.sha256}.js`, assetSha256: match.sha256};
}
