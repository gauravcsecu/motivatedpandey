# Security model

## Layers

1. **Database (authoritative):** Row Level Security on every table. `public.is_admin()` returns true only for users listed in `admin_users`.
2. **Server:** every admin page and server action calls `requireAdmin()` (verifies the session with Supabase Auth and checks `is_admin`). Server actions also whitelist tables/fields (`src/lib/admin-schema.ts`) and validate input.
3. **Proxy:** `/admin/*` requests without a session are redirected to `/admin/login` (convenience only; not relied on for security).

## Who can do what

| Data | Visitors (anon) | Admin |
| --- | --- | --- |
| Site text, profile, nav, pages, sections, blocks, skills, interests | read **visible** rows only | full |
| Experiences, achievements | read **published + visible** only | full |
| Posts | read **published** with `published_at <= now()` | full |
| Social links | read visible rows **with a URL** | full |
| Contact messages | **no read**; insert only via `submit_contact_message()` | read / mark read / delete |
| Anonymous messages, replies | no access (phase 3 adds a validated submit function and a public view of approved items only) | full |
| `admin_users` | no access | read only (changes via SQL Editor) |

`anon` has only `SELECT` on public content tables (all other privileges revoked).

## Contact form

* `submit_contact_message()` is `SECURITY DEFINER` with `search_path=''`; validates lengths and email format.
* Rate limits: 3 messages / 10 min per sender (salted SHA-256 of IP, raw IP never stored) and 60 / hour globally.
* Honeypot field and minimum fill time reject most bots before the database is called.

## Storage (`media` bucket)

* Public read (images are shown on the public site).
* Insert / update / delete / list: admin only (`is_admin()` policies on `storage.objects`).
* Bucket limits: 10 MB per file; JPEG, PNG, WebP, AVIF, GIF only.

## Other

* All user-provided text is rendered as text (React escaping); no raw HTML is rendered in phase 1. The phase 2 rich-text editor will sanitize HTML server-side before saving.
* Security headers: `X-Frame-Options: DENY`, `nosniff`, strict referrer policy, restrictive permissions policy. Admin responses are `no-store` and `noindex`.
* No secrets in the repo. `.env*` is git-ignored except `.env.example`.
