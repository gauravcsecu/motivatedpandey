-- ============================================================================
-- The Gaurav Journal — core schema
-- All editable content lives here. Public users read only visible/published
-- rows (enforced by RLS). Only users listed in admin_users can write.
-- ============================================================================

-- ---------- helpers ---------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------- admins ----------------------------------------------------------
create table public.admin_users (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

-- ---------- media -----------------------------------------------------------
create table public.media_assets (
  id             uuid primary key default gen_random_uuid(),
  storage_path   text unique,              -- path inside the "media" bucket
  public_url     text,                     -- for external/placeholder images
  alt_text       text not null default '',
  caption        text,
  width          int,
  height         int,
  focal_x        numeric(5,2) default 50,  -- focal point in %, used for object-position
  focal_y        numeric(5,2) default 50,
  mime_type      text,
  size_bytes     bigint,
  is_placeholder boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- ---------- site settings (every global label / heading / text) ------------
create table public.site_settings (
  key         text primary key check (key ~ '^[a-z0-9_.]+$'),
  value       text not null default '',
  group_name  text not null default 'general',
  label       text not null,
  help_text   text,
  input_type  text not null default 'text' check (input_type in ('text','textarea','url','color','email')),
  position    int  not null default 0,
  updated_at  timestamptz not null default now()
);

-- ---------- profile ---------------------------------------------------------
create table public.profiles (
  id            uuid primary key default gen_random_uuid(),
  full_name     text not null,
  tagline       text not null default '',
  short_intro   text not null default '',
  photo_id      uuid references public.media_assets(id) on delete set null,
  location_label text,
  is_primary    boolean not null default true,
  updated_at    timestamptz not null default now()
);
create unique index profiles_one_primary on public.profiles (is_primary) where is_primary;

-- ---------- navigation ------------------------------------------------------
create table public.navigation_items (
  id         uuid primary key default gen_random_uuid(),
  label      text not null,
  href       text not null,
  location   text not null default 'header' check (location in ('header','footer')),
  position   int  not null default 0,
  visible    boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.navigation_items (location, position);

-- ---------- pages, sections, blocks ----------------------------------------
create table public.pages (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title           text not null,
  intro           text,
  seo_title       text,
  seo_description text,
  visible         boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table public.page_sections (
  id           uuid primary key default gen_random_uuid(),
  page_id      uuid not null references public.pages(id) on delete cascade,
  section_type text not null check (section_type in (
                 'hero','quick_links','text','quote','story_blocks','image_text',
                 'timeline','achievements','skills','interests','social','contact_form','cta')),
  eyebrow      text,
  heading      text,
  subheading   text,
  body         text,
  image_id     uuid references public.media_assets(id) on delete set null,
  cta_label    text,
  cta_href     text,
  background   text not null default 'default' check (background in ('default','muted','card','accent')),
  position     int  not null default 0,
  visible      boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index on public.page_sections (page_id, position);

create table public.content_blocks (
  id          uuid primary key default gen_random_uuid(),
  section_id  uuid not null references public.page_sections(id) on delete cascade,
  block_type  text not null default 'text' check (block_type in ('text','quote','image','milestone')),
  heading     text,
  body        text,
  image_id    uuid references public.media_assets(id) on delete set null,
  attribution text,
  position    int  not null default 0,
  visible     boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index on public.content_blocks (section_id, position);

-- ---------- career / achievements / skills / interests ---------------------
create table public.experiences (
  id             uuid primary key default gen_random_uuid(),
  kind           text not null default 'work' check (kind in ('education','work','government','project','course','training','milestone')),
  title          text not null,
  organization   text,
  period_label   text,           -- free text such as "2019 – 2023" or "[Add dates]"
  sort_date      date,           -- optional, used only for ordering hints
  description    text,
  is_placeholder boolean not null default false,
  status         text not null default 'published' check (status in ('draft','published')),
  position       int  not null default 0,
  visible        boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index on public.experiences (position);

create table public.achievements (
  id             uuid primary key default gen_random_uuid(),
  category       text not null default 'academic' check (category in ('academic','competitive_exams','professional','technical','certifications','personal')),
  title          text not null,
  description    text,
  date_label     text,
  image_id       uuid references public.media_assets(id) on delete set null,
  link_url       text,
  is_placeholder boolean not null default false,
  status         text not null default 'draft' check (status in ('draft','published')),
  position       int  not null default 0,
  visible        boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table public.skill_categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  description text,
  position    int  not null default 0,
  visible     boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.skills (
  id              uuid primary key default gen_random_uuid(),
  category_id     uuid not null references public.skill_categories(id) on delete cascade,
  name            text not null,
  experience_note text,   -- in Gaurav's own words, no percentages
  position        int  not null default 0,
  visible         boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index on public.skills (category_id, position);

create table public.interests (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title      text not null,
  summary    text,
  body       text,
  image_id   uuid references public.media_assets(id) on delete set null,
  position   int  not null default 0,
  visible    boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.social_links (
  id         uuid primary key default gen_random_uuid(),
  platform   text not null,                 -- instagram, youtube, linkedin, github, x, other
  label      text not null,
  url        text not null default '',
  position   int  not null default 0,
  visible    boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- blog (UI in phase 2, schema now) --------------------------------
create table public.post_categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique check (slug ~ '^[a-z0-9-]+$'),
  description text,
  position    int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.post_tags (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  slug       text not null unique check (slug ~ '^[a-z0-9-]+$'),
  created_at timestamptz not null default now()
);

create table public.posts (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title           text not null,
  subtitle        text,
  excerpt         text,
  content_html    text not null default '',
  cover_image_id  uuid references public.media_assets(id) on delete set null,
  category_id     uuid references public.post_categories(id) on delete set null,
  status          text not null default 'draft' check (status in ('draft','published')),
  featured        boolean not null default false,
  published_at    timestamptz,
  reading_minutes int,
  seo_title       text,
  seo_description text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index on public.posts (status, published_at desc);

create table public.post_tag_map (
  post_id uuid not null references public.posts(id) on delete cascade,
  tag_id  uuid not null references public.post_tags(id) on delete cascade,
  primary key (post_id, tag_id)
);

create table public.post_images (
  id       uuid primary key default gen_random_uuid(),
  post_id  uuid not null references public.posts(id) on delete cascade,
  image_id uuid not null references public.media_assets(id) on delete cascade,
  caption  text,
  position int not null default 0
);

-- ---------- gallery (UI in phase 2) -----------------------------------------
create table public.gallery_images (
  id         uuid primary key default gen_random_uuid(),
  image_id   uuid not null references public.media_assets(id) on delete cascade,
  category   text not null default 'personal' check (category in ('travel','cooking','professional','mentoring','personal')),
  caption    text,
  position   int not null default 0,
  visible    boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- anonymous messages (UI in phase 3) ------------------------------
create table public.message_categories (
  id       uuid primary key default gen_random_uuid(),
  name     text not null,
  position int not null default 0,
  visible  boolean not null default true
);

create table public.anonymous_messages (
  id             uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  category_id    uuid references public.message_categories(id) on delete set null,
  title          text,
  body           text not null,
  public_body    text,          -- redacted version shown publicly
  is_anonymous   boolean not null default true,
  display_name   text,
  status         text not null default 'pending' check (status in ('pending','approved','rejected','answered')),
  ip_hash        text,          -- salted hash, only for rate limiting
  created_at     timestamptz not null default now(),
  approved_at    timestamptz,
  updated_at     timestamptz not null default now()
);
create index on public.anonymous_messages (status, created_at desc);

create table public.message_replies (
  id           uuid primary key default gen_random_uuid(),
  message_id   uuid not null references public.anonymous_messages(id) on delete cascade,
  body         text not null,
  status       text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ---------- contact ---------------------------------------------------------
create table public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text,
  email      text,
  subject    text,
  body       text not null,
  ip_hash    text,
  is_read    boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.contact_messages (created_at desc);
create index on public.contact_messages (ip_hash, created_at desc);

-- ---------- updated_at triggers ---------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['media_assets','site_settings','profiles','navigation_items','pages',
    'page_sections','content_blocks','experiences','achievements','skill_categories','skills',
    'interests','social_links','post_categories','posts','gallery_images','anonymous_messages','message_replies']
  loop
    execute format('create trigger set_updated_at before update on public.%I
                    for each row execute function public.set_updated_at()', t);
  end loop;
end $$;
