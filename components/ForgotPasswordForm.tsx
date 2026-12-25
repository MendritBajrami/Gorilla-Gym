"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { authClient } from "@/lib/auth/client";

const copy = {
  sq: {
    eyebrow: "GORILLA GYM · MEMBER AREA",
    heading: "Rivendos fjalëkalimin.",
    intro: "Shkruaj emailin e llogarisë. Do të dërgojmë një lidhje për të vendosur fjalëkalim të ri.",
    email: "Email",
    error: "Nuk u dërgua lidhja. Kontrollo emailin dhe provo përsëri.",
    sent: "Nëse ekziston një llogari me këtë email, lidhja e rivendosjes është dërguar. Kontrollo edhe dosjen Spam.",
    sending: "Duke dërguar...",
    send: "Dërgo lidhjen",
    back: "Kthehu te hyrja",
  },
  en: {
    eyebrow: "GORILLA GYM · MEMBER AREA",
    heading: "Reset your password.",
    intro: "Enter your account email and we’ll send a link to choose a new password.",
    email: "Email",
    error: "The reset link could not be sent. Check the email and try again.",
    sent: "If an account exists for this email, a reset link has been sent. Check your spam folder too.",
    sending: "Sending...",
    send: "Send reset link",
    back: "Back to sign in",
  },
};

export default function ForgotPasswordForm() {
  const [lang, setLang] = useState<"sq" | "en">("sq");
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const t = copy[lang];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");

    try {
      const result = await authClient.requestPasswordReset({
        email: email.trim().toLowerCase(),
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (result.error) throw new Error(result.error.message);
      setSent(true);
    } catch {
      setError("Nuk u dërgua lidhja. Kontrollo emailin dhe provo përsëri.");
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
        <form onSubmit={submit} className="auth-form">
          <label>{t.email}
            <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          {error && <p role="alert" className="auth-error">{t.error}</p>}
          {sent && <p role="status" className="auth-info">{t.sent}</p>}
          <button className="button auth-submit" disabled={pending || sent}>
            {pending ? t.sending : t.send}
            <ArrowRight size={17} />
          </button>
        </form>
        <Link className="auth-back-link" href="/login"><ArrowLeft size={15} />{t.back}</Link>
      </section>
    </main>
  );
}
