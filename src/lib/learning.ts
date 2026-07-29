import { supabase } from '@/lib/supabaseClient';

export interface PurchaseRecord {
  id: string;
  course_id: string;
  course_name: string;
  created_at: string;
  status: string;
}

// Real purchases only, for the currently logged-in student (RLS already
// restricts rows to `auth.uid() = user_id`, this just orders them).
export async function fetchMyPurchases(): Promise<PurchaseRecord[]> {
  const { data, error } = await supabase
    .from('purchases')
    .select('id, course_id, course_name, created_at, status')
    .eq('status', 'paid')
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data as PurchaseRecord[];
}

// Set of lesson ids the student has marked complete, across all courses.
export async function fetchCompletedLessonIds(): Promise<Set<string>> {
  const { data, error } = await supabase.from('lesson_progress').select('lesson_id');
  if (error || !data) return new Set();
  return new Set(data.map((r) => r.lesson_id as string));
}

export async function markLessonComplete(userId: string, courseId: string, lessonId: string) {
  return supabase.from('lesson_progress').upsert(
    { user_id: userId, course_id: courseId, lesson_id: lessonId },
    { onConflict: 'user_id,course_id,lesson_id' }
  );
}

export async function unmarkLessonComplete(userId: string, courseId: string, lessonId: string) {
  return supabase
    .from('lesson_progress')
    .delete()
    .eq('user_id', userId)
    .eq('course_id', courseId)
    .eq('lesson_id', lessonId);
}

// Asks the bunny-signed-url Edge Function for a short-lived embed URL for a
// specific lesson's video. Returns null if the function isn't deployed yet,
// the student doesn't have a paid purchase, or the lesson has no video
// attached yet (see CourseData.lessonVideoIds in src/data/courses.ts).
export async function fetchLessonEmbedUrl(courseId: string, videoGuid: string): Promise<string | null> {
  try {
    const { data, error } = await supabase.functions.invoke('bunny-signed-url', {
      body: { courseId, videoGuid },
    });
    if (error || !data?.embedUrl) return null;
    return data.embedUrl as string;
  } catch {
    return null;
  }
}
