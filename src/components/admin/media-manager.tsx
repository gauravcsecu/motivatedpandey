"use client";

import Image from "next/image";
import { useState } from "react";
import { deleteMedia, registerMedia, saveRecord } from "@/app/admin/actions";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { useAction } from "./collection-editor";
import { useToast } from "./toast";

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];
const MAX = 10 * 1024 * 1024;

type Item = { id: string; url: string | null; alt_text: string; caption: string | null; width: number | null; height: number | null; focal_x: number | null; focal_y: number | null; used: string[] };

function readSize(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => { resolve({ width: img.naturalWidth, height: img.naturalHeight }); URL.revokeObjectURL(url); };
    img.onerror = () => { reject(new Error("Could not read image")); URL.revokeObjectURL(url); };
    img.src = url;
  });
}

export function MediaUploader() {
  const toast = useToast();
  const { pending, run } = useAction();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [alt, setAlt] = useState("");
  const [caption, setCaption] = useState("");
  const [busy, setBusy] = useState(false);

  const pick = (f: File | null) => {
    if (preview) URL.revokeObjectURL(preview);
    if (f && !TYPES.includes(f.type)) { toast("error", "Use a JPG, PNG, WebP, AVIF or GIF image."); return; }
    if (f && f.size > MAX) { toast("error", "Image is larger than 10 MB."); return; }
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : null);
  };

  const upload = async () => {
    if (!file) return;
    if (!alt.trim()) { toast("error", "Please describe the image (alt text)."); return; }
    setBusy(true);
    try {
      const { width, height } = await readSize(file);
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace("jpeg", "jpg");
      const path = `uploads/${crypto.randomUUID()}.${ext}`;
      const supabase = createBrowserSupabase();
      const { error } = await supabase.storage.from("media").upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
      if (error) throw error;
      run(() => registerMedia({ storage_path: path, alt_text: alt, caption, width, height, mime_type: file.type, size_bytes: file.size }), "Uploaded", (r) => {
        if (r.ok) { pick(null); setAlt(""); setCaption(""); }
      });
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card p-6">
      <h2 className="font-serif text-2xl">Upload a photo</h2>
      <p className="mt-1 text-sm text-ink-soft">JPG, PNG, WebP, AVIF or GIF, up to 10 MB. The original is kept; the site serves resized WebP/AVIF versions automatically.</p>
      <div className="mt-5 grid gap-5 md:grid-cols-[220px_1fr]">
        <label className="relative flex aspect-square cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-line bg-muted text-sm text-ink-soft hover:border-accent">
          {preview ? <Image src={preview} alt="Preview" fill unoptimized className="object-contain" /> : <span>Choose image</span>}
          <input type="file" accept={TYPES.join(",")} className="sr-only" onChange={(e) => pick(e.target.files?.[0] ?? null)} />
        </label>
        <div className="grid content-start gap-4">
          <div>
            <label htmlFor="up-alt" className="label">Alt text (what is in the photo?) <span className="text-red-700">*</span></label>
            <input id="up-alt" className="field" value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={300} />
          </div>
          <div>
            <label htmlFor="up-cap" className="label">Caption (optional)</label>
            <input id="up-cap" className="field" value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={500} />
          </div>
          <div><button type="button" className="btn-primary" disabled={!file || busy || pending} onClick={upload}>{busy || pending ? "Uploading…" : "Upload"}</button></div>
          <p className="text-xs text-ink-soft">Visual crop, zoom and rotate editor arrives in the next phase. For now, set a focal point below after uploading so faces are never cut off.</p>
        </div>
      </div>
    </div>
  );
}

export function MediaCard({ item }: { item: Item }) {
  const { pending, run } = useAction();
  const [alt, setAlt] = useState(item.alt_text);
  const [caption, setCaption] = useState(item.caption ?? "");
  const [fx, setFx] = useState(Number(item.focal_x ?? 50));
  const [fy, setFy] = useState(Number(item.focal_y ?? 50));
  const [confirm, setConfirm] = useState(false);
  return (
    <li className="card overflow-hidden">
      <div
        className="relative aspect-[4/3] cursor-crosshair bg-muted"
        title="Click to set the focal point"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setFx(Math.round(((e.clientX - r.left) / r.width) * 100));
          setFy(Math.round(((e.clientY - r.top) / r.height) * 100));
        }}
      >
        {item.url && <Image src={item.url} alt={item.alt_text} fill sizes="320px" className="object-cover" style={{ objectPosition: `${fx}% ${fy}%` }} />}
        <span aria-hidden className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-accent shadow" style={{ left: `${fx}%`, top: `${fy}%` }} />
      </div>
      <div className="grid gap-3 p-4 text-sm">
        <p className="text-xs text-ink-soft">{item.width}×{item.height}px · focal {fx}% / {fy}% (click image to change)</p>
        <input aria-label="Alt text" className="field" value={alt} onChange={(e) => setAlt(e.target.value)} />
        <input aria-label="Caption" placeholder="Caption" className="field" value={caption} onChange={(e) => setCaption(e.target.value)} />
        {item.used.length > 0 && <p className="text-xs text-ink-soft">Used in: {item.used.join(", ")}</p>}
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primary px-3 py-1.5" disabled={pending}
            onClick={() => run(() => saveRecord("media_assets", item.id, { alt_text: alt, caption, focal_x: fx, focal_y: fy }))}>Save</button>
          {confirm ? (
            <>
              <button type="button" className="btn bg-red-700 px-3 py-1.5 text-white" disabled={pending}
                onClick={() => run(() => deleteMedia(item.id), "Deleted")}>Confirm delete</button>
              <button type="button" className="btn-ghost px-3 py-1.5" onClick={() => setConfirm(false)}>Cancel</button>
            </>
          ) : (
            <button type="button" className="btn-ghost px-3 py-1.5 text-red-700" onClick={() => setConfirm(true)}>Delete</button>
          )}
        </div>
      </div>
    </li>
  );
}
