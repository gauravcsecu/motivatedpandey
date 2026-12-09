"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { submitContact, type ContactState } from "@/app/actions/contact";

type Labels = {
  name: string; email: string; message: string;
  modeLabel: string; modeNamed: string; modeAnonymous: string; anonymousNote: string;
  submit: string; sending: string; success: string; error: string; privacy: string;
};

export function ContactForm({ labels }: { labels: Labels }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(submitContact, { status: "idle" });
  const [anonymous, setAnonymous] = useState(false);
  const startedRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (startedRef.current) startedRef.current.value = String(Date.now());
  }, []);
  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
    if (startedRef.current) startedRef.current.value = String(Date.now());
  }, [state]);

  const option = (value: boolean, label: string) => (
    <label
      className={`flex-1 cursor-pointer rounded-full px-4 py-2 text-center text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent ${
        anonymous === value ? "bg-ink text-bg" : "text-ink-soft hover:text-ink"
      }`}
    >
      <input
        type="radio"
        name="mode"
        value={value ? "anonymous" : "named"}
        checked={anonymous === value}
        onChange={() => setAnonymous(value)}
        className="sr-only"
      />
      {label}
    </label>
  );

  return (
    <form ref={formRef} action={action} className="card space-y-5 p-6 sm:p-8">
      <fieldset>
        <legend className="label">{labels.modeLabel}</legend>
        <div className="mt-1 flex gap-1 rounded-full border border-line bg-bg p-1">
          {option(false, labels.modeNamed)}
          {option(true, labels.modeAnonymous)}
        </div>
      </fieldset>

      {anonymous ? (
        <p className="rounded-xl bg-muted px-4 py-3 text-sm leading-relaxed text-ink-soft">{labels.anonymousNote}</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="c-name" className="label">{labels.name}</label>
            <input id="c-name" name="name" maxLength={120} autoComplete="name" className="field" />
          </div>
          <div>
            <label htmlFor="c-email" className="label">{labels.email}</label>
            <input id="c-email" name="email" type="email" maxLength={254} autoComplete="email" className="field" />
          </div>
        </div>
      )}

      <div>
        <label htmlFor="c-message" className="label">{labels.message}</label>
        <textarea id="c-message" name="message" required minLength={5} maxLength={5000} rows={6} className="field resize-y" />
      </div>
      {/* spam protection */}
      <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="c-website">Website</label>
        <input id="c-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <input ref={startedRef} type="hidden" name="started" defaultValue="0" />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button type="submit" className="btn-primary" disabled={pending}>
          {pending ? labels.sending : labels.submit}
        </button>
        <p role="status" aria-live="polite" className="text-sm">
          {state.status === "success" && <span className="text-green-700">{labels.success}</span>}
          {state.status === "error" && <span className="text-red-700">{state.message || labels.error}</span>}
        </p>
      </div>
      {labels.privacy && <p className="border-t border-line pt-4 text-xs leading-relaxed text-ink-soft">{labels.privacy}</p>}
    </form>
  );
}
