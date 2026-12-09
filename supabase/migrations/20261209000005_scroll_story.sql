-- ============================================================================
-- Immersive scroll story ("scroll_story" section with "scene" blocks).
-- Each scene = pose image + text + kinetic band words + motion preset.
-- Seeded on a separate, unlinked page "home-3d" for preview; moved to the
-- real homepage only after Gaurav approves.
-- ============================================================================
alter table public.content_blocks
  add column eyebrow   text,
  add column cta_label text,
  add column motion    text check (motion in ('stand','fall','lie','spin_sit','peek','slide'));

alter table public.content_blocks drop constraint content_blocks_block_type_check;
alter table public.content_blocks add constraint content_blocks_block_type_check
  check (block_type in ('text','quote','image','milestone','scene'));

alter table public.page_sections drop constraint page_sections_section_type_check;
alter table public.page_sections add constraint page_sections_section_type_check
  check (section_type in ('hero','quick_links','text','quote','story_blocks','image_text',
    'timeline','achievements','skills','interests','social','contact_form','cta','scroll_story','marquee'));

-- Stand-in photos shipped with the site (public/scenes). Replaceable in Admin > Media.
insert into public.media_assets (public_url, alt_text, width, height, focal_x, focal_y) values
 ('/scenes/pose-standing.webp', 'Gaurav standing in a dark suit, hand in pocket', 798, 1600, 50, 20),
 ('/scenes/pose-portrait.webp', 'Gaurav in a black blazer, smiling at the camera', 941, 1426, 50, 25),
 ('/scenes/pose-rider.webp',    'Gaurav in a leather jacket with arms crossed', 458, 904, 50, 20),
 ('/scenes/portrait.webp',      'Portrait of Gaurav in a black blazer and white shirt', 788, 1400, 50, 30),
 ('/scenes/calf.webp',          'Gaurav resting his head against a young calf', 960, 756, 55, 40),
 ('/scenes/dog.webp',           'Gaurav petting a black dog on a hillside', 1280, 576, 60, 50),
 ('/scenes/rider.webp',         'Gaurav at night in a leather jacket beside a motorbike', 580, 1280, 50, 30);

do $$
declare p uuid; s uuid; m_stand uuid; m_portrait uuid; m_rider uuid;
begin
  select id into m_stand    from public.media_assets where public_url = '/scenes/pose-standing.webp';
  select id into m_portrait from public.media_assets where public_url = '/scenes/pose-portrait.webp';
  select id into m_rider    from public.media_assets where public_url = '/scenes/pose-rider.webp';

  insert into public.pages (slug, title, seo_title, seo_description)
  values ('home-3d', 'Home (immersive preview)', 'Gaurav Pandey — The Gaurav Journal', null)
  returning id into p;

  insert into public.page_sections (page_id, section_type, position) values (p, 'scroll_story', 1)
  returning id into s;

  insert into public.content_blocks (section_id, block_type, motion, eyebrow, heading, body, attribution, cta_label, link_href, image_id, position) values
   (s,'scene','stand','Hello, I''m','Gaurav Pandey',
    'An engineer by education, a learner by nature, a mentor by choice and an explorer at heart.',
    'Engineer · Learner · Mentor · Explorer', null, null, m_stand, 1),
   (s,'scene','fall','Keep scrolling…','Oops. I fell for learning.',
    'Computer Science and Engineering at the University of Calcutta, then backend systems with Java and Spring Boot.',
    'Java · Spring Boot · REST APIs · Kafka · Redis · ClickHouse', null, null, m_stand, 2),
   (s,'scene','lie','Make yourself comfortable','I''ll wait here while you read.',
    'Today I serve as a technical officer with the Government of India. Off the clock: mentor, cook, curious mind.',
    'Patience · Empathy · Public service', null, null, m_stand, 3),
   (s,'scene','peek','About me','Curious about the person behind the code?',
    'The journey, the values and the little things that make me, me.',
    'About me · About me · About me', 'Read my story', '/about', m_portrait, 4),
   (s,'scene','slide','Explorer at heart','Off the desk, on the road.',
    'Travelling, cooking, psychology, Sanskrit recitation, stand-up comedy and long conversations.',
    'Travel · Cooking · Mentoring · Sanskrit · Comedy', 'See my human side', '/human-side', m_rider, 5);

  -- the rest of the homepage, copied so the preview shows the full flow
  insert into public.page_sections (page_id, section_type, eyebrow, heading, subheading, body, image_id, cta_label, cta_href, background, position, visible)
  select p, section_type, eyebrow, heading, subheading, body, image_id, cta_label, cta_href, background, position + 1, visible
  from public.page_sections
  where page_id = (select id from public.pages where slug = 'home') and section_type <> 'hero';

  insert into public.content_blocks (section_id, block_type, heading, body, link_href, position, visible)
  select ns.id, b.block_type, b.heading, b.body, b.link_href, b.position, b.visible
  from public.content_blocks b
  join public.page_sections os on os.id = b.section_id
  join public.pages op on op.id = os.page_id and op.slug = 'home'
  join public.page_sections ns on ns.page_id = p and ns.section_type = os.section_type and ns.position = os.position + 1;
end $$;

-- Real photos for existing content
update public.profiles set photo_id = (select id from public.media_assets where public_url = '/scenes/portrait.webp') where is_primary;
update public.interests set image_id = (select id from public.media_assets where public_url = '/scenes/dog.webp') where slug = 'travelling';
update public.content_blocks set image_id = (select id from public.media_assets where public_url = '/scenes/calf.webp')
 where heading = 'Who I am' and section_id in (select s.id from public.page_sections s join public.pages p on p.id = s.page_id where p.slug = 'about');
