// Supabase Edge Function: bunny-signed-url
//
// Deploy with:
//   supabase functions deploy bunny-signed-url
//
// Required secrets:
//   supabase secrets set BUNNY_LIBRARY_ID=123456
//   supabase secrets set BUNNY_TOKEN_AUTH_KEY=xxxxxxxx   (Library -> Security -> Token Authentication Key)
//   supabase secrets set SUPABASE_SERVICE_ROLE_KEY=eyJ...
//
// What this does:
//   The student's browser calls this function with { courseId, videoGuid }.
//   1. Verifies the caller is logged in (reads their JWT automatically -- Supabase
//      passes it in the Authorization header for you).
//   2. Checks the `purchases` table: does this user have a `status = 'paid'` row
//      for this exact course? If not -> 403, no URL is issued.
//   3. If yes, builds a Bunny Stream "token authentication" URL that is only
//      valid for a short time (10 minutes), so it can't be shared/reused later.
//
// This is the piece that makes "only paying students can watch" actually real --
// without it, anyone with a video GUID could watch for free.

import { createClient } from 'npm:@supabase/supabase-js@2';

const BUNNY_LIBRARY_ID = Deno.env.get('BUNNY_LIBRARY_ID') ?? '';
const BUNNY_TOKEN_AUTH_KEY = Deno.env.get('BUNNY_TOKEN_AUTH_KEY') ?? '';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { courseId, videoGuid } = await req.json();
    if (!courseId || !videoGuid) {
      return new Response(JSON.stringify({ error: 'Missing courseId or videoGuid' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Identify the calling student from their auth token.
    const authHeader = req.headers.get('Authorization') ?? '';
    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);
    const { data: userData, error: userErr } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    );
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ error: 'Not authenticated' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const userId = userData.user.id;

    // Verify a real, paid purchase exists for this course.
    const { data: purchase } = await supabase
      .from('purchases')
      .select('id')
      .eq('user_id', userId)
      .eq('course_id', courseId)
      .eq('status', 'paid')
      .limit(1)
      .maybeSingle();

    if (!purchase) {
      return new Response(JSON.stringify({ error: 'No active purchase for this course' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Build a Bunny Stream signed URL, valid for 10 minutes.
    const expires = Math.floor(Date.now() / 1000) + 60 * 10;
    const signature = await sha256Hex(`${BUNNY_TOKEN_AUTH_KEY}${videoGuid}${expires}`);
    const embedUrl =
      `https://iframe.mediadelivery.net/embed/${BUNNY_LIBRARY_ID}/${videoGuid}` +
      `?token=${signature}&expires=${expires}`;

    return new Response(JSON.stringify({ embedUrl, expires }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
