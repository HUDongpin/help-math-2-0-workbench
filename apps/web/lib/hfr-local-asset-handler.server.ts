import 'server-only';

import {hfrAssetRequest, hfrAssetResponse} from './hfr-local-access';
import {isG678ProtectedVercelPreviewEnabled} from './g678-preview-policy';

const closed = () => new Response(null, {status: 404, headers: {'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow, noarchive'}});

/** Serves only assets of the locked Grades 6-8 release pack, to a same-lesson document. */
export async function respondToHfrAsset(request: Request) {
  const binding = hfrAssetRequest(new URL(request.url), request.headers, request.method);
  if (!binding || !(binding.publishedCourse || binding.experienceCourse ||
      process.env.HELP_MATH_G678_RELEASE_RUNTIME_ROOT || isG678ProtectedVercelPreviewEnabled())) return closed();
  try {
    if (binding.publishedCourse) {
      const {grade, moduleCode, lessonNumber} = binding.publishedCourse;
      const {readG678PublishedCourse} = await import('./g678-published-course.server');
      const course = await readG678PublishedCourse(grade, moduleCode, lessonNumber);
      if (!course?.descriptor.pages.some(page => page.animationId === binding.animationId)) return closed();
    }
    const {readG678CurrentJsExperienceCourse, readG678ReleaseAsset} = await import('@/lib/g678-release-runtime.server');
    if (binding.experienceCourse) {
      const {moduleCode, lessonNumber} = binding.experienceCourse;
      const course = await readG678CurrentJsExperienceCourse(moduleCode, lessonNumber);
      if (!course?.descriptor.pages.some(page => page.animationId === binding.animationId)) return closed();
    }
    const asset = await readG678ReleaseAsset(binding.animationId, binding.resource);
    return asset ? hfrAssetResponse(asset.bytes, binding, request.method as 'GET' | 'HEAD') : closed();
  } catch {return closed();}
}
