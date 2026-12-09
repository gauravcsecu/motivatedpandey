"use client";

import { useActionState } from "react";
import { signIn, type LoginState } from "../auth-actions";

export function LoginForm({ notAdmin }: { notAdmin: boolean }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, notAdmin ? { error: "This account is not an administrator." } : {});
  return (
    <form action={action} className="card w-full max-w-sm space-y-5 p-8">
      <div>
        <p className="eyebrow">Private</p>
        <h1 className="mt-2 font-serif text-3xl">Admin sign in</h1>
      </div>
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required className="field" />
      </div>
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field" />
      </div>
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      <button className="btn-primary w-full" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
