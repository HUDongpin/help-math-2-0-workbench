import G678CoursePage from '../../../[grade]/[lesson]/[moduleLesson]/page';

export {metadata} from '../../../[grade]/[lesson]/[moduleLesson]/page';
export const dynamic = 'force-dynamic';

// Keep the shared course outside the elementary page's client entry. Next
// otherwise includes its player chunks in the initial document as well.
export default function SharedCoursePage({params}: {
  params: Promise<{locale: string; lesson: string; moduleLesson: string}>;
}) {
  return G678CoursePage({params: params.then(value => ({...value, grade: 'shared'}))});
}
