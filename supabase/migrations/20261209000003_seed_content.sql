-- ============================================================================
-- Starting content. Everything here is editable from /admin.
-- Only facts from Gaurav's brief are used. Unconfirmed details are left empty
-- and flagged with is_placeholder = true so the admin shows "Needs review".
-- WBJEE / GATE ranks are NOT published (seeded as a draft only).
-- ============================================================================

alter table public.content_blocks add column link_href text;

-- ---------- site settings ---------------------------------------------------
insert into public.site_settings (key, value, group_name, label, input_type, position, help_text) values
 ('site.name',               'The Gaurav Journal', 'Site & SEO', 'Site name', 'text', 1, 'Shown in browser tabs and search results'),
 ('seo.default_title',       'Gaurav Pandey — The Gaurav Journal', 'Site & SEO', 'Default page title', 'text', 2, null),
 ('seo.default_description', 'Engineer, learner, mentor and explorer. The professional journey and human side of Gaurav Pandey.', 'Site & SEO', 'Default description for search engines', 'textarea', 3, null),
 ('theme.accent_color',      '#A78359', 'Theme', 'Accent colour', 'color', 1, 'Used for links, buttons and highlights'),
 ('header.brand_label',      'Gaurav Pandey', 'Header & footer', 'Name shown in the header', 'text', 1, null),
 ('header.menu_label',       'Menu', 'Header & footer', 'Mobile menu button label', 'text', 2, null),
 ('footer.tagline',          'I am more than my profession. I believe in continuous learning, helping people, human connections, creativity, technology and exploring life.', 'Header & footer', 'Footer tagline', 'textarea', 3, null),
 ('footer.nav_heading',      'Explore', 'Header & footer', 'Footer links heading', 'text', 4, null),
 ('footer.social_heading',   'Elsewhere', 'Header & footer', 'Footer social heading', 'text', 5, null),
 ('footer.copyright',        '© {year} Gaurav Pandey. All rights reserved.', 'Header & footer', 'Copyright line', 'text', 6, '{year} is replaced with the current year'),
 ('common.skip_link',        'Skip to content', 'Common labels', 'Keyboard "skip to content" link', 'text', 1, null),
 ('common.read_more',        'Read more', 'Common labels', '"Read more" link text', 'text', 2, null),
 ('common.coming_soon',      'Stories and photos coming soon.', 'Common labels', 'Text shown where content will be added later', 'text', 3, null),
 ('common.back_label',       'Back', 'Common labels', '"Back" link text', 'text', 4, null),
 ('career.empty',            'Entries will appear here soon.', 'Career & achievements', 'Text when the timeline is empty', 'text', 1, null),
 ('achievements.empty',      'Achievements will be added after review.', 'Career & achievements', 'Text when there are no published achievements', 'text', 2, null),
 ('achievements.cat.academic',          'Academic', 'Career & achievements', 'Category label: academic', 'text', 3, null),
 ('achievements.cat.competitive_exams', 'Competitive examinations', 'Career & achievements', 'Category label: competitive exams', 'text', 4, null),
 ('achievements.cat.professional',      'Professional', 'Career & achievements', 'Category label: professional', 'text', 5, null),
 ('achievements.cat.technical',         'Technical', 'Career & achievements', 'Category label: technical', 'text', 6, null),
 ('achievements.cat.certifications',    'Certifications', 'Career & achievements', 'Category label: certifications', 'text', 7, null),
 ('achievements.cat.personal',          'Personal milestones', 'Career & achievements', 'Category label: personal', 'text', 8, null),
 ('career.kind.education',  'Education', 'Career & achievements', 'Timeline label: education', 'text', 9, null),
 ('career.kind.work',       'Software development', 'Career & achievements', 'Timeline label: work', 'text', 10, null),
 ('career.kind.government', 'Government service', 'Career & achievements', 'Timeline label: government', 'text', 11, null),
 ('career.kind.project',    'Project', 'Career & achievements', 'Timeline label: project', 'text', 12, null),
 ('career.kind.course',     'Course', 'Career & achievements', 'Timeline label: course', 'text', 13, null),
 ('career.kind.training',   'Training', 'Career & achievements', 'Timeline label: training', 'text', 14, null),
 ('career.kind.milestone',  'Milestone', 'Career & achievements', 'Timeline label: milestone', 'text', 15, null),
 ('contact.name_label',     'Your name (optional)', 'Contact form', 'Name field label', 'text', 1, null),
 ('contact.email_label',    'Email (optional, only if you want a reply)', 'Contact form', 'Email field label', 'text', 2, null),
 ('contact.subject_label',  'Subject (optional)', 'Contact form', 'Subject field label', 'text', 3, null),
 ('contact.message_label',  'Message', 'Contact form', 'Message field label', 'text', 4, null),
 ('contact.submit_label',   'Send message', 'Contact form', 'Submit button text', 'text', 5, null),
 ('contact.sending_label',  'Sending…', 'Contact form', 'Button text while sending', 'text', 6, null),
 ('contact.success',        'Thank you — your message has reached me. I read every one.', 'Contact form', 'Success message', 'textarea', 7, null),
 ('contact.error',          'Something went wrong. Please try again in a few minutes.', 'Contact form', 'Error message', 'textarea', 8, null),
 ('contact.privacy',        'Privacy: your message is stored privately and only I can read it. Name and email are optional. A one-way, salted fingerprint of your network address is kept briefly to prevent spam; your IP address itself is not stored.', 'Contact form', 'Privacy notice', 'textarea', 9, null),
 ('notfound.heading',       'This page wandered off', '404 page', 'Heading', 'text', 1, null),
 ('notfound.body',          'The page you are looking for does not exist or has moved.', '404 page', 'Text', 'textarea', 2, null),
 ('notfound.link_label',    'Go back home', '404 page', 'Link text', 'text', 3, null);

-- ---------- profile ---------------------------------------------------------
insert into public.profiles (full_name, tagline, short_intro) values (
 'Gaurav Pandey',
 'An engineer by education, a learner by nature, a mentor by choice and an explorer at heart.',
 'I studied Computer Science and Engineering at the University of Calcutta and built backend systems with Java and Spring Boot. Today I serve as a technical officer with the Government of India. Outside work, you will find me cooking, mentoring, travelling and learning something new.');

-- ---------- navigation ------------------------------------------------------
insert into public.navigation_items (label, href, location, position) values
 ('Home','/','header',1),('About','/about','header',2),('Career','/career','header',3),
 ('Skills','/skills','header',4),('Human Side','/human-side','header',5),('Contact','/contact','header',6),
 ('About','/about','footer',1),('Career','/career','footer',2),('Skills','/skills','footer',3),
 ('Human Side','/human-side','footer',4),('Contact','/contact','footer',5);

-- ---------- social links (hidden until a URL is added) ----------------------
insert into public.social_links (platform, label, position) values
 ('linkedin','LinkedIn',1),('github','GitHub',2),('instagram','Instagram',3),('youtube','YouTube',4),('x','X',5);

-- ---------- message categories (used in phase 3) ----------------------------
insert into public.message_categories (name, position) values
 ('Personal life',1),('Career',2),('Education',3),('Relationships',4),('Motivation',5),('General questions',6),('Other',7);

-- ---------- career ----------------------------------------------------------
insert into public.experiences (kind, title, organization, period_label, description, is_placeholder, position) values
 ('education','B.Tech in Computer Science and Engineering','University of Calcutta', null,
  'Foundations in computer science and engineering.', true, 1),
 ('work','Backend software development', null, null,
  'Built and tested backend services with Java and Spring Boot: REST API development, unit and integration testing with JUnit and Mockito, debugging, and working with Docker, Kafka, ClickHouse, Redis and Postman.', true, 2),
 ('government','Technical Officer, Government of India', null, null,
  'Serving in a technical role in public service. Details of the work are intentionally kept general.', true, 3);

insert into public.achievements (category, title, description, is_placeholder, status, position) values
 ('competitive_exams','[Needs your confirmation] WBJEE / GATE results',
  'Draft only — not shown publicly. Confirm the exact exam, year, rank and wording before publishing.', true, 'draft', 1);

-- ---------- skills ----------------------------------------------------------
with c as (
  insert into public.skill_categories (name, position) values
   ('Programming',1),('Backend',2),('Tools',3),('Testing',4)
  returning id, name)
insert into public.skills (category_id, name, position)
select c.id, s.name, s.pos from c join (values
 ('Programming','Java',1),('Programming','SQL',2),
 ('Backend','Spring Boot',1),('Backend','REST APIs',2),('Backend','JPA / Hibernate',3),
 ('Tools','Docker',1),('Tools','Git',2),('Tools','Gradle',3),('Tools','Postman',4),('Tools','Kafka',5),('Tools','Redis',6),('Tools','ClickHouse',7),
 ('Testing','JUnit',1),('Testing','Mockito',2),('Testing','Unit testing',3),('Testing','Integration testing',4)
) as s(cat, name, pos) on s.cat = c.name;

-- ---------- human side ------------------------------------------------------
insert into public.interests (slug, title, summary, position) values
 ('cooking','Cooking','Experiments in the kitchen, favourite dishes, recipes and the stories behind them.',1),
 ('mentoring','Mentoring','Helping students, guiding people, explaining concepts and learning together.',2),
 ('travelling','Travelling','Travel diaries, places, photographs and experiences from the road.',3),
 ('psychology','Psychology & human behaviour','Observations, reflections and life lessons about how people think and feel.',4),
 ('creativity','Creativity','Writing, humour, Sanskrit recitation, quotes and other things that spark joy.',5);

-- ---------- pages & sections ------------------------------------------------
insert into public.pages (slug, title, seo_title, seo_description) values
 ('home','Home', null, null),
 ('about','About me','About — Gaurav Pandey','The story of Gaurav Pandey: education, work, values and the things he enjoys.'),
 ('career','Professional journey','Career — Gaurav Pandey','Education, software development and public service.'),
 ('skills','Technical skills','Skills — Gaurav Pandey','Java, Spring Boot, REST APIs, testing and the tools Gaurav works with.'),
 ('human-side','My human side','Human side — Gaurav Pandey','Cooking, mentoring, travelling, psychology and creativity.'),
 ('contact','Contact','Contact — Gaurav Pandey','Get in touch with Gaurav Pandey.');

do $$
declare
  p_home uuid; p_about uuid; p_career uuid; p_skills uuid; p_human uuid; p_contact uuid;
  s uuid;
begin
  select id into p_home from public.pages where slug='home';
  select id into p_about from public.pages where slug='about';
  select id into p_career from public.pages where slug='career';
  select id into p_skills from public.pages where slug='skills';
  select id into p_human from public.pages where slug='human-side';
  select id into p_contact from public.pages where slug='contact';

  -- HOME
  insert into public.page_sections (page_id, section_type, eyebrow, cta_label, cta_href, position)
  values (p_home,'hero','Hello, I''m','Read my story','/about',1);

  insert into public.page_sections (page_id, section_type, eyebrow, heading, position, background)
  values (p_home,'quick_links','Start here','Explore the journal',2,'muted') returning id into s;
  insert into public.content_blocks (section_id, heading, body, link_href, position) values
   (s,'About','The story so far — education, work, values and what drives me.','/about',1),
   (s,'Career','A timeline of learning, software development and public service.','/career',2),
   (s,'Skills','The languages, frameworks and tools I work with.','/skills',3),
   (s,'Human Side','Cooking, mentoring, travel, psychology and creativity.','/human-side',4),
   (s,'Contact','Questions, ideas or just a hello.','/contact',5);

  insert into public.page_sections (page_id, section_type, body, subheading, position)
  values (p_home,'quote','I am more than my profession. I believe in continuous learning, helping people, human connections, creativity, technology and exploring life.','Gaurav Pandey',3);

  insert into public.page_sections (page_id, section_type, eyebrow, heading, subheading, cta_label, cta_href, position)
  values (p_home,'interests','Beyond the desk','The human side','A few of the things that make me who I am.','See all','/human-side',4);

  insert into public.page_sections (page_id, section_type, heading, body, cta_label, cta_href, position, background)
  values (p_home,'cta','Let''s talk','Have a question, an idea, or want to learn something together? I would love to hear from you.','Get in touch','/contact',5,'card');

  -- ABOUT
  insert into public.page_sections (page_id, section_type, eyebrow, heading, body, position)
  values (p_about,'text','About me','Engineer, learner, mentor, explorer',
   'I studied Computer Science and Engineering at the University of Calcutta, built backend systems with Java and Spring Boot, and now serve as a technical officer with the Government of India. This page is about the person behind those lines.',1);

  insert into public.page_sections (page_id, section_type, eyebrow, heading, position, background)
  values (p_about,'story_blocks','My story','The journey so far',2,'muted') returning id into s;
  insert into public.content_blocks (section_id, block_type, heading, body, position) values
   (s,'text','Education','I earned a B.Tech in Computer Science and Engineering from the University of Calcutta.',1),
   (s,'text','Professional journey','My work began in backend development: designing REST APIs with Java and Spring Boot, writing tests with JUnit and Mockito, debugging, and integrating systems with tools like Kafka, Redis and ClickHouse. Today I serve as a technical officer with the Government of India.',2),
   (s,'text','Who I am','People describe me through adaptability, patience and empathy. I enjoy analytical thinking and problem-solving, and I am always willing to learn.',3),
   (s,'quote',null,'I am more than my profession.',4),
   (s,'text','What I enjoy','Cooking, mentoring, teaching technical concepts, travelling, psychology and human behaviour, technical writing, Sanskrit recitation, stand-up comedy, reading and sharing thoughts.',5);

  insert into public.page_sections (page_id, section_type, eyebrow, heading, body, position)
  values (p_about,'text','Values','What I believe in',
   'I believe in continuous learning, helping people, human connections, creativity, technology and exploring life.',3);

  insert into public.page_sections (page_id, section_type, heading, body, cta_label, cta_href, position, background)
  values (p_about,'cta','Want to know more?','Follow the professional journey or say hello.','See my career','/career',4,'card');

  -- CAREER
  insert into public.page_sections (page_id, section_type, eyebrow, heading, body, position)
  values (p_career,'text','Career','Professional journey','From computer science classrooms to backend engineering and public service.',1);
  insert into public.page_sections (page_id, section_type, heading, position)
  values (p_career,'timeline','Timeline',2);
  insert into public.page_sections (page_id, section_type, eyebrow, heading, position, background)
  values (p_career,'achievements','Milestones','Achievements',3,'muted');

  -- SKILLS
  insert into public.page_sections (page_id, section_type, eyebrow, heading, body, position)
  values (p_skills,'text','Skills','Technical skills','No percentage bars here. Each skill is described in terms of what I have actually done with it.',1);
  insert into public.page_sections (page_id, section_type, position)
  values (p_skills,'skills',2);

  -- HUMAN SIDE
  insert into public.page_sections (page_id, section_type, eyebrow, heading, body, position)
  values (p_human,'text','Beyond work','My human side','I am more than my profession. These are the things that keep me curious, grounded and connected to people.',1);
  insert into public.page_sections (page_id, section_type, position)
  values (p_human,'interests',2);

  -- CONTACT
  insert into public.page_sections (page_id, section_type, eyebrow, heading, body, position)
  values (p_contact,'contact_form','Contact','Get in touch','Whether it is a question, feedback, or a chance to learn together, send me a note.',1);
  insert into public.page_sections (page_id, section_type, heading, position, background)
  values (p_contact,'social','Find me elsewhere',2,'muted');
end $$;
