"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { authClient } from "@/lib/auth/client";

const copy = {
  sq: {
    eyebrow: "GORILLA GYM · MEMBER AREA",
    heading: "Fjalëkalim i ri.",
    intro: "Vendos dhe konfirmo fjalëkalimin e ri. Duhet të ketë së paku 8 karaktere.",
    password: "Fjalëkalimi i ri",
    confirm: "Konfirmo fjalëkalimin",
    short: "Fjalëkalimi duhet të ketë së paku 8 karaktere.",
    mismatch: "Fjalëkalimet nuk përputhen.",
    invalid: "Lidhja është e pavlefshme ose ka skaduar. Kërko një lidhje të re.",
    pending: "Duke ndryshuar...",
    submit: "Ndrysho fjalëkalimin",
    success: "Fjalëkalimi u ndryshua. Tani mund të hysh me fjalëkalimin e ri.",
    signIn: "Hyr në llogari",
    request: "Kërko lidhje të re",
  },
  en: {
    eyebrow: "GORILLA GYM · MEMBER AREA",
    heading: "Choose a new password.",
    intro: "Enter and confirm a new password with at least 8 characters.",
    password: "New password",
    confirm: "Confirm password",
    short: "Password must be at least 8 characters.",
    mismatch: "Passwords do not match.",
    invalid: "This link is invalid or expired. Request a new reset link.",
    pending: "Updating...",
    submit: "Update password",
    success: "Your password has been updated. You can now sign in with it.",
    signIn: "Sign in",
    request: "Request a new link",
  },
};

export default function ResetPasswordForm({ token }: { token: string }) {
  const [lang, setLang] = useState<"sq" | "en">("sq");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState("");
  const t = copy[lang];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!token) {
      setError(t.invalid);
      return;
    }
    if (password.length < 8) {
      setError(t.short);
      return;
    }
    if (password !== confirmPassword) {
      setError(t.mismatch);
      return;
    }

    setPending(true);
    try {
      const result = await authClient.resetPassword({ newPassword: password, token });
      if (result.error) throw new Error(result.error.message);
      setComplete(true);
    } catch {
      setError(t.invalid);
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-backdrop" />
      <section className="auth-card">
        <Link className="brand auth-brand" href="/" aria-label="Gorilla Gym">
          <span className="brand-mark">G</span>
          <span>GORILLA<span className="brand-light">GYM</span><small>FUSHË KOSOVË</small></span>
        </Link>
        <div className="auth-tools">
          <div className="lang-switch" aria-label="Choose language">
            <button onClick={() => setLang("sq")} aria-pressed={lang === "sq"}>SQ</button>
            <span>/</span>
            <button onClick={() => setLang("en")} aria-pressed={lang === "en"}>EN</button>
          </div>
        </div>
        <span className="eyebrow"><span className="eyebrow-line" />{t.eyebrow}</span>
        <h1>{t.heading}</h1>
        <p className="auth-intro">{t.intro}</p>
        {complete ? (
          <>
            <p role="status" className="auth-info">{t.success}</p>
            <Link className="button auth-submit" href="/login">{t.signIn} <ArrowRight size={17} /></Link>
          </>
        ) : (
          <form onSubmit={submit} className="auth-form">
            <label>{t.password}
              <input required type="password" autoComplete="new-password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>
            <label>{t.confirm}
              <input required type="password" autoComplete="new-password" minLength={8} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
            </label>
            {error && <p role="alert" className="auth-error">{error}</p>}
            <button className="button auth-submit" disabled={pending || !token}>
              {pending ? t.pending : t.submit}
              <ArrowRight size={17} />
            </button>
          </form>
        )}
        {!complete && <Link className="auth-back-link" href="/forgot-password"><ArrowLeft size={15} />{t.request}</Link>}
      </section>
    </main>
  );
}
