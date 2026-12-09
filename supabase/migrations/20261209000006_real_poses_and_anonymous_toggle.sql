-- ============================================================================
-- Real pose photos (lean / lying / armchair) + "recline" and "sit" motions,
-- seeded on a NEW preview page "home-preview" so the live /home-3d is untouched
-- until approved. Contact form: name/anonymous toggle labels, no subject field.
-- ============================================================================
alter table public.content_blocks drop constraint content_blocks_motion_check;
alter table public.content_blocks add constraint content_blocks_motion_check
  check (motion in ('stand','fall','lie','recline','sit','spin_sit','peek','slide'));

insert into public.media_assets (public_url, alt_text, width, height, focal_x, focal_y) values
 ('/scenes/pose-lean.webp',  'Gaurav in a black suit leaning against a wall', 479, 1412, 50, 20),
 ('/scenes/pose-lying.webp', 'Gaurav lying on the floor, head resting on his hand', 1516, 708, 30, 40),
 ('/scenes/pose-chair.webp', 'Gaurav sitting in an armchair, finger on his temple', 1086, 1448, 50, 30);

do $$
declare p uuid; s uuid; m_lean uuid; m_lying uuid; m_chair uuid; m_rider uuid;
begin
  select id into m_lean  from public.media_assets where public_url = '/scenes/pose-lean.webp';
  select id into m_lying from public.media_assets where public_url = '/scenes/pose-lying.webp';
  select id into m_chair from public.media_assets where public_url = '/scenes/pose-chair.webp';
  select id into m_rider from public.media_assets where public_url = '/scenes/pose-rider.webp';

  insert into public.pages (slug, title, seo_title)
  values ('home-preview', 'Home (immersive preview v2)', 'Gaurav Pandey — The Gaurav Journal')
  returning id into p;

  -- copy every section of home-3d, then swap the story scenes' poses
  insert into public.page_sections (page_id, section_type, eyebrow, heading, subheading, body, image_id, cta_label, cta_href, background, position, visible)
  select p, section_type, eyebrow, heading, subheading, body, image_id, cta_label, cta_href, background, position, visible
  from public.page_sections where page_id = (select id from public.pages where slug = 'home-3d');

  insert into public.content_blocks (section_id, block_type, motion, eyebrow, heading, body, attribution, cta_label, link_href, image_id, position, visible)
  select ns.id, b.block_type, b.motion, b.eyebrow, b.heading, b.body, b.attribution, b.cta_label, b.link_href, b.image_id, b.position, b.visible
  from public.content_blocks b
  join public.page_sections os on os.id = b.section_id
  join public.pages op on op.id = os.page_id and op.slug = 'home-3d'
  join public.page_sections ns on ns.page_id = p and ns.section_type = os.section_type and ns.position = os.position;

  select id into s from public.page_sections where page_id = p and section_type = 'scroll_story';
  update public.content_blocks set image_id = m_lean                     where section_id = s and position in (1, 2);
  update public.content_blocks set image_id = m_lying, motion = 'recline' where section_id = s and position = 3;
  update public.content_blocks set image_id = m_chair, motion = 'sit'     where section_id = s and position = 4;
end $$;

insert into public.site_settings (key, value, group_name, label, input_type, position, help_text) values
 ('contact.mode_label',     'How would you like to send this?', 'Contact form', 'Name / anonymous question', 'text', 10, null),
 ('contact.mode_named',     'With my name', 'Contact form', 'Option: show my name', 'text', 11, null),
 ('contact.mode_anonymous', 'Anonymously', 'Contact form', 'Option: stay anonymous', 'text', 12, null),
 ('contact.anonymous_note', 'Your name and email won''t be asked for or stored. Just write your message.', 'Contact form', 'Note shown in anonymous mode', 'textarea', 13, null)
on conflict (key) do nothing;
