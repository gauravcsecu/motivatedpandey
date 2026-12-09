# Setup, deployment and maintenance

## 1. Supabase

The project uses one Supabase project (free tier, region `ap-south-1` Mumbai).

Apply the migrations in `supabase/migrations/` in order (already applied to the live project):

1. `…01_core_schema.sql` — all tables, indexes, `updated_at` triggers, `is_admin()`
2. `…02_rls_policies.sql` — RLS, grants, contact form function, `media` storage bucket + policies
3. `…03_seed_content.sql` — starting content (only facts from the brief; unconfirmed items flagged)
4. `…04_harden_function_grants.sql`

With the Supabase CLI: `supabase link --project-ref <ref>` then `supabase db push`. Or paste each file into **SQL Editor** in order.

## 2. Create the admin account (do this yourself — never share the password)

1. **Turn off public sign-ups:** Dashboard → Authentication → Sign In / Providers → under *User Signups*, switch **off** “Allow new users to sign up”. Save.
2. **Create your user:** Authentication → Users → **Add user → Create new user**. Use your real email and a long unique password (a password manager is ideal). Tick **Auto Confirm User**.
3. **Grant admin rights:** SQL Editor → run (replace the email):
   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'you@example.com';
   ```
4. Sign in at `https://<your-site>/admin`.

Only accounts listed in `admin_users` can edit anything. Being signed in alone is not enough.

Recommended: Authentication → Policies/Settings → set minimum password length ≥ 12, and enable leaked-password protection if your plan offers it.

## 3. Vercel

Project is linked to the GitHub repo; every push to `main` deploys production, every PR gets a preview.

Environment variables (Project → Settings → Environment Variables) — see the table in the README. `IP_HASH_SALT` must be a random value (`openssl rand -hex 32`) and marked *Sensitive*.

## 4. How content updates work

Public pages are prerendered and cached with the tag `content`. Every admin save calls `updateTag("content")`, so the next visit renders fresh content. There is also a 1-hour time-based refresh as a safety net. No redeploy is needed for text, photos, order or visibility changes.

## 5. Images

* Upload in **Admin → Media library**. Files go to the public `media` bucket under `uploads/<uuid>.<ext>`; the original is kept.
* The site uses `next/image`, which serves resized AVIF/WebP versions automatically.
* Set a focal point (click the image) so faces stay in frame on every screen size.
* Any image slot without a photo shows a designed illustration, never a fake photo. Admin marks these as “Placeholder image”.

## 6. Backups and export

* **Free tier has no automatic downloadable backups.** Take your own:
  * Dashboard → Database → Backups is not available on free; instead use the CLI: `supabase db dump --data-only -f backup.sql` (and `supabase db dump -f schema.sql`).
  * Or Table Editor → each table → *Export to CSV*.
* Photos: Storage → `media` bucket → download, or `supabase storage cp -r ss:///media ./media-backup` with the CLI.
* Suggested rhythm: monthly, and before any big content change.

## 7. Free-tier limits to know (verify current numbers on supabase.com/pricing and vercel.com/pricing)

* **Supabase free projects pause after about a week with no activity.** A paused project makes the site show empty/fallback content until you click *Restore* in the dashboard. With regular visitors this rarely happens; visiting the admin occasionally also counts as activity.
* Supabase free: 500 MB database, 1 GB file storage, 2 free projects per org.
* Vercel Hobby: personal, non-commercial use; image optimisation and bandwidth quotas are generous for ~30 visitors.
