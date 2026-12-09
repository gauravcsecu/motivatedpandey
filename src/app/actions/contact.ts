"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { createPublicClient } from "@/lib/supabase/public";

export type ContactState = { status: "idle" | "success" | "error"; message?: string };

const clip = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().slice(0, max);

export async function submitContact(_prev: ContactState, form: FormData): Promise<ContactState> {
  // Honeypot: real people never fill this hidden field.
  if (clip(form.get("website"), 200)) return { status: "success" };
  // Time trap: bots submit instantly.
  const started = Number(form.get("started") ?? 0);
  if (!started || Date.now() - started < 2500) return { status: "error", message: "Please take a moment and try again." };

  const body = clip(form.get("message"), 5000);
  if (body.length < 5) return { status: "error", message: "Please write a slightly longer message." };

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  const salt = process.env.IP_HASH_SALT ?? "";
  const ipHash = salt ? createHash("sha256").update(`${salt}:${ip}`).digest("hex") : null;

  // Anonymous mode: never store a name or email, even if the browser sent one.
  const anonymous = form.get("mode") === "anonymous";
  const { error } = await createPublicClient().rpc("submit_contact_message", {
    p_name: anonymous ? "" : clip(form.get("name"), 120),
    p_email: anonymous ? "" : clip(form.get("email"), 254),
    p_subject: "",
    p_body: body,
    p_ip_hash: ipHash,
  });
  if (error) {
    // Validation / rate-limit messages from the database are safe to show; everything else is generic.
    const safe = error.code === "22023" || error.code === "P0001";
    if (!safe) console.error("[contact] submit failed:", error.message);
    return { status: "error", message: safe ? error.message : undefined };
  }
  return { status: "success" };
}
