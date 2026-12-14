"use client";
import { useState } from "react";
import { AUTH_MODE } from "@/lib/access";
import { familyEmail, sendReset, signInFamily, useAuthUser } from "@/lib/auth";
import { friendlyError } from "@/lib/authErrors";

function PasswordScreen() {
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);
  const [coolDown, setCoolDown] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pw || busy) return;
    setBusy(true); setMsg("");
    try { await signInFamily(pw); } catch (err) { setBad(true); setMsg(friendlyError(err)); setBusy(false); }
  };
  const reset = async () => {
    setBad(false); setMsg("");
    try {
      await sendReset();
      setMsg("A reset link was sent to the family email. Open that email, choose a new password, then come back.");
      setCoolDown(true); setTimeout(() => setCoolDown(false), 60000);
    } catch (err) { setBad(true); setMsg(friendlyError(err)); }
  };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-4 p-4">
      <h1 lang="ml" className="font-title text-2xl font-normal leading-snug sm:text-3xl">പ്രിയപ്പെട്ട പുസ്തകങ്ങൾ</h1>
      <p className="text-muted">Enter the family password.</p>
      <form onSubmit={submit} className="flex flex-col gap-3">
        {/* helps the phone offer to remember the password */}
        <input className="sr-only" type="email" autoComplete="username" value={familyEmail()} readOnly tabIndex={-1} aria-hidden />
        <label>Password
          <div className="mt-1 flex gap-2">
            <input type={show ? "text" : "password"} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" autoFocus
              aria-invalid={bad} className="min-h-14 w-full rounded-card border border-line bg-bg px-3" />
            <button type="button" onClick={() => setShow((s) => !s)} aria-pressed={show} className="min-h-14 shrink-0 rounded-card border border-line px-4">{show ? "Hide" : "Show"}</button>
          </div>
        </label>
        {msg && <p role={bad ? "alert" : "status"} className={bad ? "text-danger" : "text-muted"}>{msg}</p>}
        <button type="submit" disabled={busy || !pw} className="min-h-14 rounded-card bg-ink px-4 text-bg disabled:opacity-50">{busy ? "Checking…" : "Open"}</button>
        <button type="button" onClick={reset} disabled={coolDown} className="min-h-12 rounded-card border border-line px-4 disabled:opacity-50">Forgot password?</button>
      </form>
    </main>
  );
}

// Shows the password screen first. After sign-in the library appears and stays signed in on this device.
export default function AuthGate({ children }: { children: React.ReactNode }) {
  const user = useAuthUser();
  if (AUTH_MODE === "off") return <>{children}</>;
  if (user === undefined) return <div aria-label="Loading" className="mx-auto mt-24 h-24 max-w-sm animate-pulse rounded-card bg-surface" />;
  return user ? <>{children}</> : <PasswordScreen />;
}
