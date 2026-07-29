# Connecting Bunny Stream (video hosting)

Good news: the video player, security check ("only paying students can
watch"), and the whole learning page UI are **already built and wired up**
(`supabase/functions/bunny-signed-url`, `src/lib/learning.ts`,
`src/pages/CourseLearningPage.tsx`). What's left is entirely account setup —
no more code changes needed for this part.

## Step 1 — Get your Library ID and Token Authentication Key

1. Log into **bunny.net** → **Stream** → open your video library (create one
   if you haven't).
2. On the library's **Overview** tab, copy the **Video Library ID** (a
   number).
3. Go to the library's **Security** tab → turn on **Token Authentication** →
   copy the **Authentication Key** shown there.

## Step 2 — Give those to your Supabase Edge Function as secrets

The `bunny-signed-url` function reads three secrets. In your terminal (with
the Supabase CLI installed and `supabase login` / `supabase link` already
done for this project):

```bash
supabase secrets set BUNNY_LIBRARY_ID=123456
supabase secrets set BUNNY_TOKEN_AUTH_KEY=your-authentication-key
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

(Get the service role key from Supabase Dashboard → **Project Settings →
API** → "service_role" key. Keep it secret — it bypasses all your Row Level
Security rules.)

Then deploy the three Edge Functions this project uses (if you haven't
already, or after any update to them):

```bash
supabase functions deploy bunny-signed-url
supabase functions deploy create-checkout-session
supabase functions deploy stripe-webhook
```

## Step 3 — Upload a video and get its GUID

1. In Bunny Stream, open your library → **Videos** → **Upload** → upload the
   recording for one class.
2. Click on the uploaded video. Its **GUID** is shown on the video's details
   page (and in the URL) — it looks like `8f14e45f-ceea-4abc-89b3-...`.

## Step 4 — Attach that GUID to the correct class in the correct course

This is the one step I can't do for you — I don't have access to your Bunny
library, so I can't know which uploaded video is which class. Every course's
weekly lessons already exist as real data in `src/data/courses.ts` (that's
what powers the learning page's sidebar); each lesson just needs its real
video GUID attached.

**The fastest way: send me a list and I'll wire it all in for you.**
Something like:

```
DELF A1, Week 1, Class 1 → 8f14e45f-ceea-4abc-89b3-xxxxxxxxxxxx
DELF A1, Week 1, Class 2 → 3a2b1c9d-...
DELF A2, Week 3, Class 1 → ...
```

Send me that (course + week + which class number in that week + GUID) for as
many lessons as you've uploaded so far, and I'll update the code and hand you
a new zip with the mapping done — you don't need to touch any code yourself.

**If you'd rather do it yourself later:** open `src/data/courses.ts`, find
the course object (e.g. the DELF A1 course), and add/extend its
`lessonVideoIds` field:

```ts
lessonVideoIds: {
  'a1-w1-l0': '8f14e45f-ceea-4abc-89b3-xxxxxxxxxxxx', // Week 1, 1st class
  'a1-w1-l1': '3a2b1c9d-xxxx-xxxx-xxxx-xxxxxxxxxxxx', // Week 1, 2nd class
},
```

The id pattern is `<courseId>-w<weekNumber>-l<classIndexInThatWeek>`, where
the class index starts at **0** for the first class listed in that week.
`courseId` is `a1`, `a2`, `b1`, or `b2`. Any lesson without an entry here
simply shows a "video coming soon" message on the learning page instead of
breaking — so it's safe to fill these in gradually as you upload more
recordings.
