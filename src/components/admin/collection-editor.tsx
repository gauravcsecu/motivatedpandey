"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { deleteRecord, moveRecord, saveRecord, type ActionResult } from "@/app/admin/actions";
import { TABLES, type Field } from "@/lib/admin-schema";
import { useToast } from "./toast";

export type MediaOption = { id: string; label: string; url: string | null };
type Row = Record<string, unknown> & { id: string };

export function useAction() {
  const toast = useToast();
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<ActionResult>, success = "Saved", after?: (r: ActionResult) => void) =>
    start(async () => {
      try {
        const r = await fn();
        if (r.ok) { toast("success", success); router.refresh(); } else toast("error", r.error);
        after?.(r);
      } catch {
        toast("error", "Something went wrong. Please try again.");
      }
    });
  return { pending, run };
}

function FieldInput({ field, value, onChange, media, idPrefix }: {
  field: Field; value: unknown; onChange: (v: unknown) => void; media: MediaOption[]; idPrefix: string;
}) {
  const id = `${idPrefix}-${field.name}`;
  const common = "field";
  if (field.type === "checkbox") {
    return (
      <label htmlFor={id} className="flex items-center gap-2 text-sm">
        <input id={id} type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
        {field.label}
      </label>
    );
  }
  const label = <label htmlFor={id} className="label">{field.label}{field.required && <span className="text-red-700"> *</span>}</label>;
  const help = field.help && <p className="mt-1 text-xs text-ink-soft">{field.help}</p>;
  if (field.type === "textarea") {
    return <div>{label}<textarea id={id} className={`${common} min-h-28`} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />{help}</div>;
  }
  if (field.type === "select") {
    return (
      <div>{label}
        <select id={id} className={common} value={String(value ?? field.options?.[0]?.value ?? "")} onChange={(e) => onChange(e.target.value)}>
          {field.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>{help}
      </div>
    );
  }
  if (field.type === "media") {
    const current = media.find((m) => m.id === value);
    return (
      <div>{label}
        <div className="flex items-center gap-3">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-line bg-muted">
            {current?.url ? <Image src={current.url} alt="" fill sizes="56px" className="object-cover" /> :
              <span className="flex h-full items-center justify-center text-[10px] text-ink-soft">none</span>}
          </div>
          <select id={id} className={common} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)}>
            <option value="">— Placeholder illustration —</option>
            {media.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
          </select>
        </div>
        <p className="mt-1 text-xs text-ink-soft">{value ? "Using an uploaded photo." : "Placeholder in use. "}Upload photos in <Link className="link-accent" href="/admin/media">Media</Link>.</p>
      </div>
    );
  }
  return (
    <div>{label}
      <input id={id} className={common} type={field.type === "number" ? "number" : "text"} value={String(value ?? "")}
        onChange={(e) => onChange(e.target.value)} />{help}
    </div>
  );
}

function RowForm({ table, row, media, onSaved, scopeValue, submitLabel = "Save changes", fields: fieldsOverride }: {
  table: string; row: Partial<Row>; media: MediaOption[]; onSaved?: (r: ActionResult) => void; scopeValue?: string; submitLabel?: string; fields?: Field[];
}) {
  const cfg = TABLES[table];
  const fields = fieldsOverride ?? cfg.fields;
  const [values, setValues] = useState<Record<string, unknown>>(() =>
    Object.fromEntries(fields.map((f) => [f.name, row[f.name] ?? (f.type === "checkbox" ? f.name === "visible" : f.type === "select" ? f.options?.[0]?.value : "")])),
  );
  const { pending, run } = useAction();
  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => saveRecord(table, (row.id as string) ?? null, values, scopeValue), row.id ? "Saved" : "Added", onSaved);
      }}
    >
      {fields.map((f) => (
        <FieldInput key={f.name} field={f} value={values[f.name]} media={media} idPrefix={`${table}-${row.id ?? "new"}`}
          onChange={(v) => setValues((s) => ({ ...s, [f.name]: v }))} />
      ))}
      <div><button className="btn-primary" disabled={pending}>{pending ? "Saving…" : submitLabel}</button></div>
    </form>
  );
}

export function SingleRecordEditor({ table, row, media = [] }: { table: string; row: Row; media?: MediaOption[] }) {
  return <div className="card p-6"><RowForm table={table} row={row} media={media} /></div>;
}

function Badges({ row }: { row: Row }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      {row.visible === false && <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-ink-soft">Hidden</span>}
      {row.status === "draft" && <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-ink-soft">Draft</span>}
      {row.is_placeholder === true && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] text-amber-900">Needs review</span>}
      {"image_id" in row && !row.image_id && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] text-amber-800">Placeholder image</span>}
    </span>
  );
}

export function CollectionEditor({
  table, rows, media = [], scopeValue, extras = {}, addLabel = "Add new", titleFallback = "Untitled", emptyText = "Nothing here yet.",
}: {
  table: string; rows: Row[]; media?: MediaOption[]; scopeValue?: string; extras?: Record<string, ReactNode>;
  addLabel?: string; titleFallback?: string; emptyText?: string;
}) {
  const cfg = TABLES[table];
  const { pending, run } = useAction();
  const [confirming, setConfirming] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [addKey, setAddKey] = useState(0);

  return (
    <div className="space-y-3">
      {rows.length === 0 && <p className="text-sm text-ink-soft">{emptyText}</p>}
      <ul className="space-y-3">
        {rows.map((row, i) => {
          const title = String(row[cfg.titleField] || row.section_type || row.body || titleFallback).slice(0, 80);
          return (
            <li key={row.id}>
              <details className="card group overflow-hidden">
                <summary className="flex cursor-pointer list-none items-center gap-3 p-4 hover:bg-muted/50">
                  <span aria-hidden className="text-ink-soft transition-transform group-open:rotate-90">›</span>
                  <span className="flex-1">
                    <span className="block font-medium">{title}</span>
                    {typeof row.section_type === "string" && <span className="text-xs text-ink-soft">{row.section_type.replace("_", " ")}</span>}
                  </span>
                  <Badges row={row} />
                </summary>
                <div className="border-t border-line p-4 sm:p-6">
                  <RowForm table={table} row={row} media={media} />
                  {extras[row.id] && <div className="mt-6 border-t border-line pt-6">{extras[row.id]}</div>}
                  <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                    {cfg.ordered && (
                      <>
                        <button type="button" className="btn-ghost px-3 py-1.5" disabled={pending || i === 0}
                          onClick={() => run(() => moveRecord(table, row.id, "up"), "Moved")}>↑ Move up</button>
                        <button type="button" className="btn-ghost px-3 py-1.5" disabled={pending || i === rows.length - 1}
                          onClick={() => run(() => moveRecord(table, row.id, "down"), "Moved")}>↓ Move down</button>
                      </>
                    )}
                    {cfg.canDelete && (
                      confirming === row.id ? (
                        <span className="ml-auto flex items-center gap-2 text-sm">
                          Delete permanently?
                          <button type="button" className="btn bg-red-700 px-3 py-1.5 text-white hover:bg-red-800" disabled={pending}
                            onClick={() => run(() => deleteRecord(table, row.id), "Deleted", () => setConfirming(null))}>Yes, delete</button>
                          <button type="button" className="btn-ghost px-3 py-1.5" onClick={() => setConfirming(null)}>Cancel</button>
                        </span>
                      ) : (
                        <button type="button" className="btn-ghost ml-auto px-3 py-1.5 text-red-700" onClick={() => setConfirming(row.id)}>Delete</button>
                      )
                    )}
                  </div>
                </div>
              </details>
            </li>
          );
        })}
      </ul>
      {cfg.canCreate && (
        adding ? (
          <div className="card border-dashed p-4 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <p className="font-medium">{addLabel}</p>
              <button type="button" className="text-sm text-ink-soft hover:text-ink" onClick={() => setAdding(false)}>Cancel</button>
            </div>
            <RowForm key={addKey} table={table} row={{}} media={media} scopeValue={scopeValue} submitLabel="Add"
              onSaved={(r) => { if (r.ok) { setAdding(false); setAddKey((k) => k + 1); } }} />
          </div>
        ) : (
          <button type="button" className="btn-ghost" onClick={() => setAdding(true)}>+ {addLabel}</button>
        )
      )}
    </div>
  );
}
