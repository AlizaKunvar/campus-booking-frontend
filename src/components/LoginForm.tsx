"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError(null);
    const form = new FormData(e.currentTarget);
    const res = await signIn("credentials", {
      username: form.get("username"), password: form.get("password"), redirect: false,
    });
    setBusy(false);
    if (!res || res.error) return setError("Wrong username or password.");
    router.push(params.get("callbackUrl") ?? "/dashboard");
    router.refresh();
  }

  const field = "mt-1 w-full rounded border border-ink/30 bg-white px-3 py-2";
  return (
    <form onSubmit={onSubmit} className="max-w-sm rounded border border-ink/15 bg-white p-5" aria-label="Sign in">
      <label className="block text-sm font-medium" htmlFor="username">Username
        <input id="username" name="username" autoComplete="username" required className={field} />
      </label>
      <label className="mt-3 block text-sm font-medium" htmlFor="password">Password
        <input id="password" name="password" type="password" autoComplete="current-password" required className={field} />
      </label>
      {error && <p role="alert" className="mt-3 text-sm font-medium text-signal">{error}</p>}
      <button type="submit" disabled={busy} className="mt-4 rounded bg-steel px-4 py-2 font-medium text-white disabled:opacity-60">
        {busy ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
