export type Media = {
  id: string;
  storage_path: string | null;
  public_url: string | null;
  alt_text: string;
  caption: string | null;
  width: number | null;
  height: number | null;
  focal_x: number | null;
  focal_y: number | null;
  is_placeholder: boolean;
};

export type NavItem = { id: string; label: string; href: string; location: "header" | "footer"; position: number; visible: boolean };
export type SocialLink = { id: string; platform: string; label: string; url: string; position: number; visible: boolean };

export type Profile = {
  id: string;
  full_name: string;
  tagline: string;
  short_intro: string;
  photo_id: string | null;
  location_label: string | null;
  photo?: Media | null;
};

export type SectionType =
  | "hero" | "quick_links" | "text" | "quote" | "story_blocks" | "image_text"
  | "timeline" | "achievements" | "skills" | "interests" | "social" | "contact_form" | "cta"
  | "scroll_story" | "marquee";

export type ContentBlock = {
  id: string;
  section_id: string;
  block_type: "text" | "quote" | "image" | "milestone" | "scene";
  heading: string | null;
  body: string | null;
  image_id: string | null;
  attribution: string | null;
  link_href: string | null;
  eyebrow?: string | null;
  cta_label?: string | null;
  motion?: string | null;
  position: number;
  visible: boolean;
  image?: Media | null;
};

export type Section = {
  id: string;
  page_id: string;
  section_type: SectionType;
  eyebrow: string | null;
  heading: string | null;
  subheading: string | null;
  body: string | null;
  image_id: string | null;
  cta_label: string | null;
  cta_href: string | null;
  background: "default" | "muted" | "card" | "accent";
  position: number;
  visible: boolean;
  image?: Media | null;
  blocks: ContentBlock[];
};

export type Page = {
  id: string;
  slug: string;
  title: string;
  intro: string | null;
  seo_title: string | null;
  seo_description: string | null;
  visible: boolean;
};

export type Experience = {
  id: string;
  kind: string;
  title: string;
  organization: string | null;
  period_label: string | null;
  description: string | null;
  is_placeholder: boolean;
};

export type Achievement = {
  id: string;
  category: string;
  title: string;
  description: string | null;
  date_label: string | null;
  link_url: string | null;
  image?: Media | null;
};

export type SkillCategory = {
  id: string;
  name: string;
  description: string | null;
  skills: { id: string; name: string; experience_note: string | null }[];
};

export type Interest = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  body: string | null;
  image_id: string | null;
  image?: Media | null;
};

export type Settings = Record<string, string>;
