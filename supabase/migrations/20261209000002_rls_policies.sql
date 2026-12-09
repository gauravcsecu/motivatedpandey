-- ============================================================================
-- Row Level Security
--   * Everything is locked by default (RLS on, no policy = no access).
--   * Admin (is_admin()) can do everything on content tables.
--   * Anonymous visitors can read only visible / published content.
--   * Private tables (contact_messages, anonymous_messages, message_replies,
--     admin_users) have NO public read policy. Public writes go through
--     validated SECURITY DEFINER functions only.
-- ============================================================================

do $$
declare t text;
begin
  foreach t in array array['admin_users','media_assets','site_settings','profiles','navigation_items',
    'pages','page_sections','content_blocks','experiences','achievements','skill_categories','skills',
    'interests','social_links','post_categories','post_tags','posts','post_tag_map','post_images',
    'gallery_images','message_categories','anonymous_messages','message_replies','contact_messages']
  loop
    execute format('alter table public.%I enable row level security', t);
    -- admin full access
    if t <> 'admin_users' then
      execute format('create policy "admin full access" on public.%I for all to authenticated
                      using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    end if;
  end loop;
end $$;

-- admins can see the admin list (to confirm their own status); nobody can write via API
create policy "admin read admins" on public.admin_users for select to authenticated
  using ((select public.is_admin()));

-- ---------- public read policies --------------------------------------------
create policy "public read" on public.media_assets      for select to anon, authenticated using (true);
create policy "public read" on public.site_settings     for select to anon, authenticated using (true);
create policy "public read" on public.profiles          for select to anon, authenticated using (true);
create policy "public read" on public.navigation_items  for select to anon, authenticated using (visible);
create policy "public read" on public.pages             for select to anon, authenticated using (visible);
create policy "public read" on public.page_sections     for select to anon, authenticated
  using (visible and exists (select 1 from public.pages p where p.id = page_id and p.visible));
create policy "public read" on public.content_blocks    for select to anon, authenticated
  using (visible and exists (select 1 from public.page_sections s where s.id = section_id and s.visible));
create policy "public read" on public.experiences       for select to anon, authenticated using (visible and status = 'published');
create policy "public read" on public.achievements      for select to anon, authenticated using (visible and status = 'published');
create policy "public read" on public.skill_categories  for select to anon, authenticated using (visible);
create policy "public read" on public.skills            for select to anon, authenticated
  using (visible and exists (select 1 from public.skill_categories c where c.id = category_id and c.visible));
create policy "public read" on public.interests         for select to anon, authenticated using (visible);
create policy "public read" on public.social_links      for select to anon, authenticated using (visible and url <> '');
create policy "public read" on public.post_categories   for select to anon, authenticated using (true);
create policy "public read" on public.post_tags         for select to anon, authenticated using (true);
create policy "public read" on public.posts             for select to anon, authenticated
  using (status = 'published' and published_at <= now());
create policy "public read" on public.post_tag_map      for select to anon, authenticated
  using (exists (select 1 from public.posts p where p.id = post_id and p.status = 'published' and p.published_at <= now()));
create policy "public read" on public.post_images       for select to anon, authenticated
  using (exists (select 1 from public.posts p where p.id = post_id and p.status = 'published' and p.published_at <= now()));
create policy "public read" on public.gallery_images    for select to anon, authenticated using (visible);
create policy "public read" on public.message_categories for select to anon, authenticated using (visible);
-- anonymous_messages / message_replies / contact_messages: no public read.

-- ---------- table privileges --------------------------------------------------
-- RLS decides which rows; these grants decide which operations are even possible.
revoke all on all tables in schema public from anon;
grant select on public.media_assets, public.site_settings, public.profiles, public.navigation_items,
  public.pages, public.page_sections, public.content_blocks, public.experiences, public.achievements,
  public.skill_categories, public.skills, public.interests, public.social_links, public.post_categories,
  public.post_tags, public.posts, public.post_tag_map, public.post_images, public.gallery_images,
  public.message_categories
  to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke insert, update, delete on public.admin_users from authenticated;

-- ---------- public contact submission (validated + rate limited) -------------
create or replace function public.submit_contact_message(
  p_name text, p_email text, p_subject text, p_body text, p_ip_hash text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_body text := btrim(coalesce(p_body, ''));
  v_email text := nullif(btrim(coalesce(p_email, '')), '');
begin
  if length(v_body) < 5 or length(v_body) > 5000 then
    raise exception 'Message must be between 5 and 5000 characters' using errcode = '22023';
  end if;
  if length(coalesce(p_name,'')) > 120 or length(coalesce(p_subject,'')) > 200 then
    raise exception 'Name or subject too long' using errcode = '22023';
  end if;
  if v_email is not null and (length(v_email) > 254 or v_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$') then
    raise exception 'Invalid email address' using errcode = '22023';
  end if;
  -- per-sender limit: 3 per 10 minutes; global safety valve: 60 per hour
  if p_ip_hash is not null and (select count(*) from public.contact_messages
        where ip_hash = p_ip_hash and created_at > now() - interval '10 minutes') >= 3 then
    raise exception 'Too many messages, please try again later' using errcode = 'P0001';
  end if;
  if (select count(*) from public.contact_messages where created_at > now() - interval '1 hour') >= 60 then
    raise exception 'Too many messages, please try again later' using errcode = 'P0001';
  end if;
  insert into public.contact_messages (name, email, subject, body, ip_hash)
  values (nullif(btrim(coalesce(p_name,'')), ''), v_email, nullif(btrim(coalesce(p_subject,'')), ''), v_body, p_ip_hash);
end $$;

revoke all on function public.submit_contact_message(text,text,text,text,text) from public;
grant execute on function public.submit_contact_message(text,text,text,text,text) to anon, authenticated;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;
revoke all on function public.set_updated_at() from public, anon, authenticated;

-- ---------- storage: "media" bucket -----------------------------------------
-- Public read (images are shown on the public site), admin-only write.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760, array['image/jpeg','image/png','image/webp','image/avif','image/gif'])
on conflict (id) do nothing;

create policy "media admin select" on storage.objects for select to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
create policy "media admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy "media admin update" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
create policy "media admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
