# The Gaurav Journal — motivatedpandey

Personal portfolio and publishing site for Gaurav Pandey: professional journey, human side, and (in later phases) blog, gallery and an anonymous “Let’s Talk” space.

**Stack:** Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · Supabase (Postgres, Auth, Storage, RLS) · Vercel.

Everything visible on the site — headings, paragraphs, menu labels, footer, form labels, SEO text, accent colour, section order and visibility — is stored in Supabase and edited at **`/admin`**. Content edits go live in seconds; only code changes need a redeploy.

## Status

| Phase | Scope | State |
| --- | --- | --- |
| 1 | Architecture, design system, schema + RLS, public pages (home, about, career, skills, human side, contact), admin login, content editor, media upload, contact inbox | ✅ this PR |
| 2 | Blog with rich text editor, gallery, visual crop/zoom/rotate image editor | planned |
| 3 | Anonymous messages with moderation and public replies | planned (tables + RLS already exist) |

## Local development

```bash
cp .env.example .env.local   # fill in values (see below)
npm install
npm run dev                  # http://localhost:3000
```

| Variable | Where it is used | Secret? |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | browser + server | no |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | browser + server (protected by RLS) | no |
| `NEXT_PUBLIC_SITE_URL` | sitemap, canonical URLs, Open Graph | no |
| `IP_HASH_SALT` | server only, hashes visitor IPs for rate limiting | **yes** |

The Supabase **service-role key is not used anywhere**. Never add it to this project.

## Project layout

```
src/app/(site)/        public pages (home, [slug], human-side/[slug])
src/app/admin/         login + dashboard (server-side auth on every page and action)
src/components/site/   section renderers, header/footer, placeholder illustrations
src/components/admin/  generic collection editor, settings form, media manager
src/lib/content.ts     cached public data access (tag "content", invalidated on every admin save)
src/lib/admin-schema.ts  whitelist of editable tables/fields (used for forms and server validation)
supabase/migrations/   schema, RLS policies, seed content
docs/                  setup, security and maintenance guides
```

See **[docs/SETUP.md](docs/SETUP.md)** for Supabase, admin user, Vercel and backup instructions, and **[docs/SECURITY.md](docs/SECURITY.md)** for the RLS and storage policy reference.
