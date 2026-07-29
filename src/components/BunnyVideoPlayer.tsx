import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

interface Props {
  courseId: string;
  videoGuid: string;
  title?: string;
}

/**
 * Plays a Bunny Stream video, but only after the server confirms (via the
 * `bunny-signed-url` Edge Function) that the logged-in student actually
 * purchased this course. The signed URL expires after 10 minutes, so it
 * can't be copied and shared/reused later.
 */
export default function BunnyVideoPlayer({ courseId, videoGuid, title }: Props) {
  const [embedUrl, setEmbedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchSignedUrl() {
      setLoading(true);
      setError(null);
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token;

      const { data, error: fnError } = await supabase.functions.invoke('bunny-signed-url', {
        body: { courseId, videoGuid },
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      if (cancelled) return;
      if (fnError || !data?.embedUrl) {
        setError('আপনি এই কোর্সের জন্য নিবন্ধিত নন, অথবা ভিডিও লোড করা যায়নি।');
        setLoading(false);
        return;
      }
      setEmbedUrl(data.embedUrl);
      setLoading(false);
    }

    fetchSignedUrl();
    // Signed URL expires in 10 min -- refresh a bit before that if the
    // student keeps the lesson open for a long time.
    const interval = setInterval(fetchSignedUrl, 8 * 60 * 1000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [courseId, videoGuid]);

  if (loading) {
    return (
      <div className="w-full aspect-video flex items-center justify-center bg-black rounded-xl">
        <span className="text-white text-sm">লোড হচ্ছে...</span>
      </div>
    );
  }

  if (error || !embedUrl) {
    return (
      <div className="w-full aspect-video flex items-center justify-center bg-black rounded-xl">
        <span className="text-white text-sm px-4 text-center">{error}</span>
      </div>
    );
  }

  return (
    <div className="w-full aspect-video rounded-xl overflow-hidden">
      <iframe
        src={embedUrl}
        title={title ?? 'Lesson video'}
        loading="lazy"
        className="w-full h-full"
        allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
        allowFullScreen
      />
    </div>
  );
}
