"use client";

import { useState } from "react";
import { saveSettings } from "@/app/admin/actions";
import { useAction } from "./collection-editor";

type Setting = { key: string; value: string; label: string; help_text: string | null; input_type: string };

export function SettingsGroup({ title, items }: { title: string; items: Setting[] }) {
  const [values, setValues] = useState(() => Object.fromEntries(items.map((i) => [i.key, i.value])));
  const { pending, run } = useAction();
  const dirty = items.some((i) => values[i.key] !== i.value);
  return (
    <form
      className="card p-6"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => saveSettings(items.filter((i) => values[i.key] !== i.value).map((i) => ({ key: i.key, value: values[i.key] }))));
      }}
    >
      <h2 className="font-serif text-2xl">{title}</h2>
      <div className="mt-5 grid gap-4">
        {items.map((i) => {
          const id = `set-${i.key}`;
          return (
            <div key={i.key}>
              <label htmlFor={id} className="label">{i.label}</label>
              {i.input_type === "textarea" ? (
                <textarea id={id} className="field min-h-24" value={values[i.key]} onChange={(e) => setValues((v) => ({ ...v, [i.key]: e.target.value }))} />
              ) : i.input_type === "color" ? (
                <div className="flex items-center gap-3">
                  <input type="color" aria-label={`${i.label} picker`} value={/^#[0-9a-f]{6}$/i.test(values[i.key]) ? values[i.key] : "#a78359"}
                    onChange={(e) => setValues((v) => ({ ...v, [i.key]: e.target.value }))} className="h-10 w-14 rounded border border-line" />
                  <input id={id} className="field max-w-40" value={values[i.key]} onChange={(e) => setValues((v) => ({ ...v, [i.key]: e.target.value }))} />
                </div>
              ) : (
                <input id={id} className="field" value={values[i.key]} onChange={(e) => setValues((v) => ({ ...v, [i.key]: e.target.value }))} />
              )}
              {i.help_text && <p className="mt-1 text-xs text-ink-soft">{i.help_text}</p>}
            </div>
          );
        })}
      </div>
      <button className="btn-primary mt-6" disabled={pending || !dirty}>{pending ? "Saving…" : dirty ? "Save changes" : "Saved"}</button>
    </form>
  );
}
