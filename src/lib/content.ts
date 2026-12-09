import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { hasSupabase } from "@/lib/env";
import { MEDIA_COLUMNS } from "@/lib/media";
import type {
  Achievement, Experience, Interest, NavItem, Page, Profile, Section, Settings, SkillCategory, SocialLink,
} from "@/lib/types";

/**
 * All public content is read here. Results are cached and tagged "content";
 * every admin save calls updateTag("content"), so edits appear immediately
 * without a redeploy. If the database is unreachable we cache briefly and
 * fall back to empty values so the site still renders.
 */
export const CONTENT_TAG = "content";

function fail(where: string, error: unknown) {
  console.error(`[content] ${where}:`, error);
  cacheLife("minutes");
}

export async function getSiteData(): Promise<{
  settings: Settings;
  headerNav: NavItem[];
  footerNav: NavItem[];
  social: SocialLink[];
  profile: Profile | null;
  year: number;
}> {
  "use cache";
  cacheTag(CONTENT_TAG);
  const year = new Date().getFullYear();
  const empty = { settings: {}, headerNav: [], footerNav: [], social: [], profile: null, year };
  if (!hasSupabase) { fail("getSiteData", "Supabase env vars missing"); return empty; }
  try {
    const db = createPublicClient();
    const [s, n, so, p] = await Promise.all([
      db.from("site_settings").select("key,value"),
      db.from("navigation_items").select("*").order("position"),
      db.from("social_links").select("*").order("position"),
      db.from("profiles").select(`*, photo:media_assets(${MEDIA_COLUMNS})`).eq("is_primary", true).maybeSingle(),
    ]);
    const err = s.error || n.error || so.error || p.error;
    if (err) throw err;
    cacheLife("hours");
    const settings: Settings = Object.fromEntries((s.data ?? []).map((r) => [r.key, r.value]));
    const nav = (n.data ?? []) as NavItem[];
    return {
      settings,
      headerNav: nav.filter((i) => i.location === "header"),
      footerNav: nav.filter((i) => i.location === "footer"),
      social: (so.data ?? []) as SocialLink[],
      profile: (p.data as Profile) ?? null,
      year,
    };
  } catch (e) {
    fail("getSiteData", e);
    return empty;
  }
}

export async function getPageSlugs(): Promise<string[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  if (!hasSupabase) { fail("getPageSlugs", "env"); return []; }
  try {
    const { data, error } = await createPublicClient().from("pages").select("slug");
    if (error) throw error;
    cacheLife("hours");
    return (data ?? []).map((r) => r.slug as string);
  } catch (e) {
    fail("getPageSlugs", e);
    return [];
  }
}

export async function getPage(slug: string): Promise<{ page: Page; sections: Section[] } | null> {
  "use cache";
  cacheTag(CONTENT_TAG);
  if (!hasSupabase) { fail("getPage", "env"); return null; }
  try {
    const db = createPublicClient();
    const { data: page, error } = await db.from("pages").select("*").eq("slug", slug).maybeSingle();
    if (error) throw error;
    cacheLife("hours");
    if (!page) return null;
    const { data: sections, error: e2 } = await db
      .from("page_sections")
      .select(`*, image:media_assets(${MEDIA_COLUMNS}), blocks:content_blocks(*, image:media_assets(${MEDIA_COLUMNS}))`)
      .eq("page_id", page.id)
      .order("position");
    if (e2) throw e2;
    const list = ((sections ?? []) as Section[]).map((s) => ({
      ...s,
      blocks: [...(s.blocks ?? [])].sort((a, b) => a.position - b.position),
    }));
    return { page: page as Page, sections: list };
  } catch (e) {
    fail(`getPage(${slug})`, e);
    return null;
  }
}

export async function getExperiences(): Promise<Experience[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  if (!hasSupabase) { fail("getExperiences", "env"); return []; }
  try {
    const { data, error } = await createPublicClient().from("experiences").select("*").order("position");
    if (error) throw error;
    cacheLife("hours");
    return (data ?? []) as Experience[];
  } catch (e) {
    fail("getExperiences", e);
    return [];
  }
}

export async function getAchievements(): Promise<Achievement[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  if (!hasSupabase) { fail("getAchievements", "env"); return []; }
  try {
    const { data, error } = await createPublicClient()
      .from("achievements")
      .select(`*, image:media_assets(${MEDIA_COLUMNS})`)
      .order("position");
    if (error) throw error;
    cacheLife("hours");
    return (data ?? []) as Achievement[];
  } catch (e) {
    fail("getAchievements", e);
    return [];
  }
}

export async function getSkills(): Promise<SkillCategory[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  if (!hasSupabase) { fail("getSkills", "env"); return []; }
  try {
    const { data, error } = await createPublicClient()
      .from("skill_categories")
      .select("id,name,description,position,skills(id,name,experience_note,position)")
      .order("position");
    if (error) throw error;
    cacheLife("hours");
    return (data ?? []).map((c) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      skills: [...(c.skills ?? [])].sort((a, b) => a.position - b.position),
    }));
  } catch (e) {
    fail("getSkills", e);
    return [];
  }
}

export async function getInterests(): Promise<Interest[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  if (!hasSupabase) { fail("getInterests", "env"); return []; }
  try {
    const { data, error } = await createPublicClient()
      .from("interests")
      .select(`*, image:media_assets(${MEDIA_COLUMNS})`)
      .order("position");
    if (error) throw error;
    cacheLife("hours");
    return (data ?? []) as Interest[];
  } catch (e) {
    fail("getInterests", e);
    return [];
  }
}

export async function getInterest(slug: string): Promise<Interest | null> {
  const all = await getInterests();
  return all.find((i) => i.slug === slug) ?? null;
}
