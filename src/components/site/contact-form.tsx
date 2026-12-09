"use client";

import { useActionState, useEffect, useRef } from "react";
import { submitContact, type ContactState } from "@/app/actions/contact";

type Labels = {
  name: string; email: string; subject: string; message: string;
  submit: string; sending: string; success: string; error: string; privacy: string;
};

export function ContactForm({ labels }: { labels: Labels }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(submitContact, { status: "idle" });
  const startedRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (startedRef.current) startedRef.current.value = String(Date.now());
  }, []);
  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
    if (startedRef.current) startedRef.current.value = String(Date.now());
  }, [state]);

  return (
    <form ref={formRef} action={action} className="card space-y-5 p-6 sm:p-8" noValidate={false}>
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
      <div>
        <label htmlFor="c-subject" className="label">{labels.subject}</label>
        <input id="c-subject" name="subject" maxLength={200} className="field" />
      </div>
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
