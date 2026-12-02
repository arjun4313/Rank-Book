"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpenCheck, ShieldCheck } from "lucide-react";
import { useState } from "react";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function signIn(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/v1/auth/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json() as { error?: { message?: string } };
      if (!response.ok) throw new Error(data.error?.message ?? "Could not sign in.");
      router.replace("/admin");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="auth-page admin-login-page">
    <section className="auth-brand-panel">
      <Link className="brand brand-light" href="/">
        <span className="brand-mark"><BookOpenCheck size={21} /></span>
        <span>RANK<span>BOOK</span></span>
      </Link>
      <div>
        <span className="section-kicker">STAFF WORKSPACE</span>
        <h2>Manage learning that moves students forward.</h2>
        <p>Sign in with your authorized administrator account.</p>
      </div>
      <div className="auth-points"><span><ShieldCheck size={17} /> Restricted to authorized RANKBOOK admins</span></div>
    </section>
    <section className="auth-form-panel">
      <div className="auth-form-wrap">
        <div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><span>Admin sign in</span></div>
        <span className="section-kicker">ADMINISTRATOR</span>
        <h1>Admin sign in</h1>
        <p>Use your registered email and RANKBOOK admin password.</p>
        <form onSubmit={signIn} className="form-stack">
          <label>Gmail or email address
            <input
              type="email"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@gmail.com"
              required
              maxLength={254}
            />
          </label>
          <label>RANKBOOK admin password
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              maxLength={128}
            />
          </label>
          <p className="form-hint">Use your RANKBOOK admin password, not your Google account password.</p>
          <button className="button button-primary button-full" disabled={busy}>
            {busy ? "Signing in…" : "Sign in to admin"} <ArrowRight size={17} />
          </button>
        </form>
        {error && <p className="form-error" role="alert">{error}</p>}
        <p className="auth-switch">Student account? <Link href="/login">Student sign in</Link></p>
        <small className="auth-legal">Admin access is granted only to approved staff accounts.</small>
      </div>
    </section>
  </div>;
}
