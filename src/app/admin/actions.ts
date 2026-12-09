"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { TABLES, type Field } from "@/lib/admin-schema";
import { CONTENT_TAG } from "@/lib/content";
import { createSessionClient } from "@/lib/supabase/server";

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG = /^[a-z0-9-]+$/;
const SAFE_LINK = /^(\/[^\s]*|https?:\/\/[^\s]+|mailto:[^\s]+|#[^\s]*)$/i;

function coerce(field: Field, raw: unknown): { value?: unknown; error?: string } {
  const max = field.max ?? (field.type === "textarea" ? 20000 : 500);
  switch (field.type) {
    case "checkbox":
      return { value: raw === true || raw === "true" || raw === "on" };
    case "number": {
      if (raw === "" || raw == null) return { value: null };
      const n = Number(raw);
      if (!Number.isFinite(n)) return { error: `${field.label} must be a number` };
      return { value: Math.min(100, Math.max(0, n)) };
    }
    case "media": {
      const v = String(raw ?? "");
      if (!v) return { value: null };
      if (!UUID.test(v)) return { error: `Invalid image` };
      return { value: v };
    }
    case "select": {
      const v = String(raw ?? "");
      if (!field.options?.some((o) => o.value === v)) return { error: `Invalid ${field.label}` };
      return { value: v };
    }
    default: {
      const v = String(raw ?? "").trim();
      if (field.required && !v) return { error: `${field.label} is required` };
      if (v.length > max) return { error: `${field.label} is too long (max ${max})` };
      if (field.type === "slug" && v && !SLUG.test(v)) return { error: `${field.label}: use lowercase letters, numbers and dashes` };
      if (field.type === "url" && v && !SAFE_LINK.test(v)) return { error: `${field.label} must start with /, https://, mailto: or #` };
      // Empty optional text becomes null, except NOT NULL text columns handled by defaults
      return { value: v === "" && !field.required ? (["tagline", "short_intro", "url", "alt_text"].includes(field.name) ? "" : null) : v };
    }
  }
}

function done(): void {
  updateTag(CONTENT_TAG);
}

export async function saveRecord(
  table: string,
  id: string | null,
  values: Record<string, unknown>,
  scopeValue?: string,
): Promise<ActionResult> {
  const cfg = TABLES[table];
  if (!cfg) return { ok: false, error: "Unknown table" };
  if (id && !UUID.test(id)) return { ok: false, error: "Invalid id" };
  if (!id && !cfg.canCreate) return { ok: false, error: "Not allowed" };

  const row: Record<string, unknown> = {};
  for (const f of cfg.fields) {
    if (!(f.name in values)) continue;
    const { value, error } = coerce(f, values[f.name]);
    if (error) return { ok: false, error };
    row[f.name] = value;
  }

  const { supabase } = await requireAdmin();

  if (id) {
    const { error } = await supabase.from(table).update(row).eq("id", id);
    if (error) return { ok: false, error: friendly(error.message) };
    done();
    return { ok: true, id };
  }

  if (cfg.scope) {
    if (!scopeValue) return { ok: false, error: "Missing scope" };
    if (cfg.scope.endsWith("_id") && !UUID.test(scopeValue)) return { ok: false, error: "Invalid scope" };
    row[cfg.scope] = scopeValue;
  }
  if (cfg.ordered) {
    let q = supabase.from(table).select("position").order("position", { ascending: false }).limit(1);
    if (cfg.scope) q = q.eq(cfg.scope, scopeValue!);
    const { data } = await q;
    row.position = ((data?.[0]?.position as number | undefined) ?? 0) + 1;
  }
  const { data, error } = await supabase.from(table).insert(row).select("id").single();
  if (error) return { ok: false, error: friendly(error.message) };
  done();
  return { ok: true, id: data.id };
}

export async function deleteRecord(table: string, id: string): Promise<ActionResult> {
  const cfg = TABLES[table];
  if (!cfg?.canDelete || !UUID.test(id)) return { ok: false, error: "Not allowed" };
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) return { ok: false, error: friendly(error.message) };
  done();
  return { ok: true };
}

export async function moveRecord(table: string, id: string, direction: "up" | "down"): Promise<ActionResult> {
  const cfg = TABLES[table];
  if (!cfg?.ordered || !UUID.test(id)) return { ok: false, error: "Not allowed" };
  const { supabase } = await requireAdmin();
  const cols = cfg.scope ? `id,position,${cfg.scope}` : "id,position";
  const { data: current } = await supabase.from(table).select(cols).eq("id", id).single();
  if (!current) return { ok: false, error: "Not found" };
  const cur = current as unknown as Record<string, unknown>;

  let q = supabase.from(table).select("id,position").order("position").order("id");
  if (cfg.scope) q = q.eq(cfg.scope, cur[cfg.scope] as string);
  const { data: siblings, error } = await q;
  if (error || !siblings) return { ok: false, error: "Could not reorder" };

  const list = siblings as { id: string; position: number }[];
  const idx = list.findIndex((r) => r.id === id);
  const swap = direction === "up" ? idx - 1 : idx + 1;
  if (idx < 0 || swap < 0 || swap >= list.length) return { ok: true };
  [list[idx], list[swap]] = [list[swap], list[idx]];
  // Renumber the whole group so positions stay clean and unique.
  for (let i = 0; i < list.length; i++) {
    if (list[i].position !== i + 1) {
      const { error: e } = await supabase.from(table).update({ position: i + 1 }).eq("id", list[i].id);
      if (e) return { ok: false, error: friendly(e.message) };
    }
  }
  done();
  return { ok: true };
}

export async function saveSettings(entries: { key: string; value: string }[]): Promise<ActionResult> {
  if (!Array.isArray(entries) || entries.length > 200) return { ok: false, error: "Invalid input" };
  const { supabase } = await requireAdmin();
  for (const { key, value } of entries) {
    if (typeof key !== "string" || !/^[a-z0-9_.]+$/.test(key)) return { ok: false, error: "Invalid key" };
    const v = String(value ?? "").slice(0, 5000);
    if (key === "theme.accent_color" && !/^#[0-9a-fA-F]{6}$/.test(v)) return { ok: false, error: "Accent colour must look like #A78359" };
    const { error } = await supabase.from("site_settings").update({ value: v }).eq("key", key);
    if (error) return { ok: false, error: friendly(error.message) };
  }
  done();
  return { ok: true };
}

const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];

export async function registerMedia(input: {
  storage_path: string; alt_text: string; caption?: string; width?: number; height?: number; mime_type: string; size_bytes: number;
}): Promise<ActionResult> {
  if (!/^uploads\/[0-9a-f-]{36}\.(jpe?g|png|webp|avif|gif)$/i.test(input.storage_path)) return { ok: false, error: "Invalid path" };
  if (!ALLOWED_MIME.includes(input.mime_type)) return { ok: false, error: "Unsupported file type" };
  if (!input.alt_text?.trim()) return { ok: false, error: "Alt text is required" };
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("media_assets").insert({
    storage_path: input.storage_path,
    alt_text: input.alt_text.trim().slice(0, 300),
    caption: input.caption?.trim().slice(0, 500) || null,
    width: Number.isFinite(input.width) ? Math.round(input.width!) : null,
    height: Number.isFinite(input.height) ? Math.round(input.height!) : null,
    mime_type: input.mime_type,
    size_bytes: input.size_bytes,
  }).select("id").single();
  if (error) return { ok: false, error: friendly(error.message) };
  done();
  return { ok: true, id: data.id };
}

export async function deleteMedia(id: string): Promise<ActionResult> {
  if (!UUID.test(id)) return { ok: false, error: "Invalid id" };
  const { supabase } = await requireAdmin();
  const { data: m } = await supabase.from("media_assets").select("storage_path").eq("id", id).single();
  if (m?.storage_path) {
    const { error: se } = await supabase.storage.from("media").remove([m.storage_path]);
    if (se) return { ok: false, error: friendly(se.message) };
  }
  const { error } = await supabase.from("media_assets").delete().eq("id", id);
  if (error) return { ok: false, error: friendly(error.message) };
  done();
  return { ok: true };
}

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

function friendly(msg: string): string {
  if (/duplicate key/i.test(msg)) return "That value is already used (for example, the slug). Choose another.";
  if (/row-level security|permission denied/i.test(msg)) return "You do not have permission to do that.";
  return msg;
}
