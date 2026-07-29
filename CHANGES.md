# What changed in this update

## 1. Prices updated
DELF A1 = €59, A2 = €89, B1 = €120, B2 = €150 (`src/data/courses.ts`).

## 2. New account flow: sign up with Google or with a form
- Buying a course now opens **one combined popup** on the course page itself
  (`src/components/EnrollModal.tsx`) — full name, email, WhatsApp, date of
  birth, password, **or** "Continue with Google" — and submitting it creates
  the account **and** sends the student straight to Stripe checkout in the
  same step. There is no separate signup page in the purchase flow anymore.
- The login page (`/connection`) still has its own "Continue with Google"
  button for students who just want to log back in.
- A standalone `/signup` page still exists too (for someone who wants an
  account without buying immediately), but it's no longer part of the
  purchase flow.
- New Supabase migration `supabase/migrations/0003_profiles_and_progress.sql`
  adds a `profiles` table (full name, WhatsApp, date of birth) and a
  `lesson_progress` table (tracks which lessons each student completed).
  **Run this migration in your Supabase project** (SQL Editor, or
  `supabase db push`) before deploying.
- **You asked for no email confirmation step** — turn that off in Supabase:
  Dashboard → **Authentication → Sign In / Up** (the general page, not the
  Email provider popup) → find **"Confirm email"** near the top → turn it
  off → Save. With it off, `EnrollModal` and `SignUpPage` create the account
  and get a usable session immediately, no email step at all.

### To finish enabling Google sign-in
Google sign-in itself is a Supabase Auth setting, not something in the code:
1. Supabase Dashboard → Authentication → Sign In / Up → Auth Providers → enable **Google**.
2. Create OAuth credentials in Google Cloud Console and paste the Client ID /
   Secret into that same Supabase screen.
3. Add your site's URL to Supabase's "Redirect URLs" list (Authentication →
   URL Configuration) — e.g. `https://fnformation.com/**`.
(Already working as of your last test — just documenting it here for future reference.)

## 3. New student dashboard (`/portal`)
Redesigned to match the reference screenshot: a sidebar (Dashboard, My
Courses, Saved Courses, Assignments, Membership & Billing, Profile, Help &
Support, Log out), stat cards (purchased / completed / running / categories,
all computed from real purchase + progress data — never fake numbers), a
"Continue learning" list with real per-course progress bars, and a profile
editor.

"Saved courses" honestly shows a "coming soon" message rather than a fake
wishlist, since no bookmarking feature was requested/built yet — happy to add
that if useful.

## 4. New course learning page (`/portal/learn/:slug`)
Matches the reference screenshot: a left sidebar listing every week from your
real curriculum data (`src/data/courses.ts`), a video player area, and
Video Lesson / Lesson Material / Discussion tabs. Students can mark lessons
complete, which feeds the dashboard's progress bars.

**Important — this page needs real video IDs to actually play videos.**
The interface is fully wired to your existing `bunny-signed-url` Edge
Function (which already checks the student paid before issuing a video URL),
but there was no per-lesson video data in the project to connect to. I added
an optional `lessonVideoIds` map on each course in `src/data/courses.ts` —
until you fill in a Bunny video GUID for a lesson there, that lesson shows a
clean "video coming soon" placeholder instead of a broken player. Example:

```ts
// inside the DELF A1 course object in src/data/courses.ts
lessonVideoIds: {
  'a1-w1-l0': 'your-bunny-video-guid-here',
},
```
(The id format is `<courseId>-w<week>-l<lessonIndexInWeek>`, e.g. the first
class of week 1.)

Weekly assignments (already in your curriculum data) show up as a document
in the sidebar too, so the page uses your real content throughout instead of
invented material.

## 5. Stripe checkout & webhook
`create-checkout-session` and `stripe-webhook` now pass/read the logged-in
student's `user_id`, so a purchase is linked to the exact account they
created — including Google accounts — instead of only matching by email.
**Redeploy both functions** (`supabase functions deploy create-checkout-session`
and `supabase functions deploy stripe-webhook`) for this to take effect.

## Redeploy checklist
1. Run the new SQL migration in Supabase.
2. Enable Google as an Auth provider in Supabase (see above).
3. Redeploy `create-checkout-session` and `stripe-webhook` Edge Functions.
4. Push this code — your existing GitHub Actions workflow will build and
   publish it to GitHub Pages as before.
