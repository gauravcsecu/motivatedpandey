/**
 * Declarative description of every admin-editable table.
 * Shared by the client (to render forms) and the server (to whitelist and validate input).
 */
export type FieldType = "text" | "textarea" | "url" | "slug" | "select" | "checkbox" | "media" | "number";

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: { value: string; label: string }[];
  help?: string;
  max?: number;
};

export type TableConfig = {
  fields: Field[];
  scope?: string;          // column that groups rows for ordering (e.g. page_id)
  ordered?: boolean;       // has a position column
  titleField: string;
  canCreate?: boolean;
  canDelete?: boolean;
};

const status = { name: "status", label: "Status", type: "select", options: [
  { value: "published", label: "Published" }, { value: "draft", label: "Draft (hidden)" }] } as const satisfies Field;
const visible = { name: "visible", label: "Visible on site", type: "checkbox" } as const satisfies Field;
const placeholder = { name: "is_placeholder", label: "Needs my review (placeholder / unconfirmed)", type: "checkbox" } as const satisfies Field;

export const SECTION_TYPES = [
  { value: "text", label: "Text" },
  { value: "quote", label: "Quote" },
  { value: "image_text", label: "Image + text" },
  { value: "story_blocks", label: "Story blocks (uses blocks)" },
  { value: "quick_links", label: "Link cards (uses blocks)" },
  { value: "cta", label: "Call to action" },
  { value: "hero", label: "Hero (profile intro)" },
  { value: "timeline", label: "Career timeline" },
  { value: "achievements", label: "Achievements list" },
  { value: "skills", label: "Skills list" },
  { value: "interests", label: "Human side cards" },
  { value: "social", label: "Social links" },
  { value: "contact_form", label: "Contact form" },
  { value: "scroll_story", label: "Immersive scroll story (uses scene blocks)" },
  { value: "marquee", label: "Moving text band (uses heading)" },
];

export const TABLES: Record<string, TableConfig> = {
  profiles: {
    titleField: "full_name", canCreate: false, canDelete: false,
    fields: [
      { name: "full_name", label: "Full name", type: "text", required: true },
      { name: "tagline", label: "Tagline", type: "textarea" },
      { name: "short_intro", label: "Short introduction", type: "textarea" },
      { name: "photo_id", label: "Profile photo", type: "media" },
      { name: "location_label", label: "Location (optional)", type: "text" },
    ],
  },
  navigation_items: {
    titleField: "label", ordered: true, scope: "location", canCreate: true, canDelete: true,
    fields: [
      { name: "label", label: "Label", type: "text", required: true },
      { name: "href", label: "Link (e.g. /about or https://…)", type: "url", required: true },
      visible,
    ],
  },
  social_links: {
    titleField: "label", ordered: true, canCreate: true, canDelete: true,
    fields: [
      { name: "platform", label: "Icon", type: "select", options: [
        { value: "linkedin", label: "LinkedIn" }, { value: "github", label: "GitHub" }, { value: "instagram", label: "Instagram" },
        { value: "youtube", label: "YouTube" }, { value: "x", label: "X / Twitter" }, { value: "other", label: "Other (link icon)" }] },
      { name: "label", label: "Label", type: "text", required: true },
      { name: "url", label: "URL", type: "url", help: "Hidden on the site until a URL is added and Visible is ticked." },
      visible,
    ],
  },
  pages: {
    titleField: "title", canCreate: true, canDelete: true,
    fields: [
      { name: "title", label: "Page title (admin + browser)", type: "text", required: true },
      { name: "slug", label: "URL slug", type: "slug", required: true, help: "Lowercase letters, numbers and dashes. The page lives at /slug." },
      { name: "seo_title", label: "SEO title", type: "text" },
      { name: "seo_description", label: "SEO description", type: "textarea", max: 300 },
      visible,
    ],
  },
  page_sections: {
    titleField: "heading", ordered: true, scope: "page_id", canCreate: true, canDelete: true,
    fields: [
      { name: "section_type", label: "Section type", type: "select", options: SECTION_TYPES },
      { name: "eyebrow", label: "Small label above heading", type: "text" },
      { name: "heading", label: "Heading", type: "text" },
      { name: "subheading", label: "Subheading (quote: attribution; hero: tagline override)", type: "textarea" },
      { name: "body", label: "Text (blank line = new paragraph)", type: "textarea" },
      { name: "image_id", label: "Image", type: "media" },
      { name: "cta_label", label: "Button text", type: "text" },
      { name: "cta_href", label: "Button link", type: "url" },
      { name: "background", label: "Background", type: "select", options: [
        { value: "default", label: "Default" }, { value: "muted", label: "Soft beige" }, { value: "card", label: "Card" }, { value: "accent", label: "Accent tint" }] },
      visible,
    ],
  },
  content_blocks: {
    titleField: "heading", ordered: true, scope: "section_id", canCreate: true, canDelete: true,
    fields: [
      { name: "block_type", label: "Block type", type: "select", options: [
        { value: "text", label: "Text" }, { value: "quote", label: "Quote" }, { value: "image", label: "Image" },
        { value: "milestone", label: "Milestone" }, { value: "scene", label: "Scroll scene (immersive story)" }] },
      { name: "motion", label: "Scene animation (scroll scenes only)", type: "select", options: [
        { value: "stand", label: "Stand (gentle float)" }, { value: "fall", label: "Fall onto the text band" },
        { value: "lie", label: "Lie on the band" }, { value: "recline", label: "Lying photo settles in" }, { value: "sit", label: "Framed photo spins in (e.g. sitting)" }, { value: "spin_sit", label: "Spin down and land" },
        { value: "peek", label: "Peek up from behind the band" }, { value: "slide", label: "Slide in from the side" }],
        help: "Upload background-removed PNG/WebP cut-outs for the best effect." },
      { name: "eyebrow", label: "Small label (scroll scenes)", type: "text" },
      { name: "heading", label: "Heading", type: "text" },
      { name: "body", label: "Text", type: "textarea" },
      { name: "attribution", label: "Quote attribution / scene band words", type: "text" },
      { name: "cta_label", label: "Button text (scroll scenes)", type: "text" },
      { name: "link_href", label: "Link (link cards, scene button)", type: "url" },
      { name: "image_id", label: "Image / pose", type: "media" },
      visible,
    ],
  },
  experiences: {
    titleField: "title", ordered: true, canCreate: true, canDelete: true,
    fields: [
      { name: "kind", label: "Type", type: "select", options: [
        { value: "education", label: "Education" }, { value: "work", label: "Software development" }, { value: "government", label: "Government service" },
        { value: "project", label: "Project" }, { value: "course", label: "Course" }, { value: "training", label: "Training" }, { value: "milestone", label: "Milestone" }] },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "organization", label: "Organisation", type: "text" },
      { name: "period_label", label: "Dates (free text, e.g. 2019 – 2023)", type: "text" },
      { name: "description", label: "Description", type: "textarea", help: "Keep government work general. No confidential details." },
      status, visible, placeholder,
    ],
  },
  achievements: {
    titleField: "title", ordered: true, canCreate: true, canDelete: true,
    fields: [
      { name: "category", label: "Category", type: "select", options: [
        { value: "academic", label: "Academic" }, { value: "competitive_exams", label: "Competitive examinations" },
        { value: "professional", label: "Professional" }, { value: "technical", label: "Technical" },
        { value: "certifications", label: "Certifications" }, { value: "personal", label: "Personal milestones" }] },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "date_label", label: "Date (free text)", type: "text" },
      { name: "link_url", label: "Link (optional)", type: "url" },
      { name: "image_id", label: "Image / certificate", type: "media" },
      status, visible, placeholder,
    ],
  },
  skill_categories: {
    titleField: "name", ordered: true, canCreate: true, canDelete: true,
    fields: [
      { name: "name", label: "Category name", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      visible,
    ],
  },
  skills: {
    titleField: "name", ordered: true, scope: "category_id", canCreate: true, canDelete: true,
    fields: [
      { name: "name", label: "Skill", type: "text", required: true },
      { name: "experience_note", label: "What I have done with it (your words)", type: "textarea" },
      visible,
    ],
  },
  interests: {
    titleField: "title", ordered: true, canCreate: true, canDelete: true,
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "slug", label: "URL slug", type: "slug", required: true },
      { name: "summary", label: "Short summary", type: "textarea" },
      { name: "body", label: "Full story (blank line = new paragraph)", type: "textarea" },
      { name: "image_id", label: "Image", type: "media" },
      visible,
    ],
  },
  media_assets: {
    titleField: "alt_text", canCreate: false, canDelete: false,
    fields: [
      { name: "alt_text", label: "Alt text (describe the image)", type: "text", required: true },
      { name: "caption", label: "Caption", type: "text" },
      { name: "focal_x", label: "Focal point X (0–100%)", type: "number" },
      { name: "focal_y", label: "Focal point Y (0–100%)", type: "number" },
    ],
  },
  contact_messages: {
    titleField: "name", canCreate: false, canDelete: true,
    fields: [{ name: "is_read", label: "Read", type: "checkbox" }],
  },
};
