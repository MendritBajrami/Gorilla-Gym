"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { business } from "@/lib/data";

const roleNames = {
  receptionist: { sq: "Recepcionist/e", en: "Receptionist" },
  cleaner: { sq: "Mirëmbajtës/e", en: "Cleaner / maintenance" },
  trainer: { sq: "Trajner/e fitnesi", en: "Fitness trainer" },
} as const;

export default function JobApplicationForm({ role }: { role: keyof typeof roleNames }) {
  const [lang, setLang] = useState<"sq" | "en">("sq");
  const [pending, setPending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const t = lang === "sq"
    ? {
        name: "Emri dhe mbiemri",
        email: "Email",
        phone: "Telefoni",
        city: "Qyteti",
        experience: "Përvoja e punës",
        cv: "Ngarko CV-në",
        fileHelp: "PDF ose DOCX · maksimumi 4 MB. CV ruhet privatisht.",
        submit: "Dërgo aplikimin",
        back: "Kthehu te pozitat",
        title: "Apliko për pozicionin",
        intro: "Plotëso të dhënat e tua dhe bashkëngjit CV-në. Këtë formular e hap vetëm nga pozita që zgjedh.",
        success: "Aplikimi u dërgua me sukses.",
        successText: "Faleminderit për interesimin. Ekipi ynë do ta shqyrtojë aplikimin tënd.",
        error: "Aplikimi nuk u dërgua. Kontrollo fushat dhe provo përsëri.",
        experiencePlaceholder: "Përshkruaj shkurt përvojën dhe aftësitë tua.",
        home: "Faqja kryesore",
      }
    : {
        name: "Full name",
        email: "Email",
        phone: "Phone",
        city: "City",
        experience: "Work experience",
        cv: "Upload your CV",
        fileHelp: "PDF or DOCX · 4 MB maximum. Your CV is stored privately.",
        submit: "Send application",
        back: "Back to open positions",
        title: "Apply for this role",
        intro: "Fill in your details and attach your CV. This form is reached only from the role you selected.",
        success: "Your application was sent.",
        successText: "Thanks for your interest. Our team will review your application.",
        error: "Your application could not be sent. Check the form and try again.",
        experiencePlaceholder: "Briefly describe your experience and skills.",
        home: "Home page",
      };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const form = new FormData(event.currentTarget);
      form.set("role", role);
      const response = await fetch("/api/careers/apply", { method: "POST", body: form });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || t.error);
      setSubmitted(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t.error);
    } finally {
      setPending(false);
    }
  };

  const tel = `tel:${business.phone.replace(/\s/g, "")}`;

  return (
    <main className="job-apply-page">
      <header className="portal-header">
        <Link className="brand" href="/" aria-label="Gorilla Gym">
          <span className="brand-mark">G</span>
          <span>GORILLA<span className="brand-light">GYM</span><small>FUSHË KOSOVË</small></span>
        </Link>
        <div className="lang-switch" aria-label="Choose language">
          <button onClick={() => setLang("sq")} aria-pressed={lang === "sq"}>SQ</button>
          <span>/</span>
          <button onClick={() => setLang("en")} aria-pressed={lang === "en"}>EN</button>
        </div>
      </header>
      <section className="job-apply-card">
        <Link className="job-back" href="/careers"><ArrowLeft size={15} />{t.back}</Link>
        {submitted ? (
          <div className="job-success">
            <span><Check size={25} /></span>
            <h1>{t.success}</h1>
            <p>{t.successText}</p>
            <Link className="button" href="/">{t.home}<ArrowRight size={16} /></Link>
          </div>
        ) : (
          <>
            <span className="eyebrow"><span className="eyebrow-line" />GORILLA GYM · CAREERS</span>
            <h1>{t.title}<span className="teal-dot">.</span></h1>
            <p className="job-position-name">{roleNames[role][lang]}</p>
            <p className="job-apply-intro">{t.intro}</p>
            <form className="job-apply-form" onSubmit={submit}>
              <label>{t.name}<input name="fullName" required minLength={2} maxLength={120} autoComplete="name" /></label>
              <div className="portal-form-row">
                <label>{t.email}<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
                <label>{t.phone}<input name="phone" type="tel" required maxLength={40} autoComplete="tel" /></label>
              </div>
              <label>{t.city}<input name="city" required minLength={2} maxLength={100} autoComplete="address-level2" /></label>
              <label>{t.experience}
                <textarea name="experience" required minLength={8} maxLength={4000} rows={5} placeholder={t.experiencePlaceholder} />
              </label>
              <label className="cv-upload-label">
                {t.cv}
                <input
                  name="cv"
                  type="file"
                  required
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                />
                <small>{t.fileHelp}</small>
              </label>
              {error && <p className="auth-error" role="alert">{error}</p>}
              <button className="button" disabled={pending}>{pending ? "..." : t.submit}<ArrowRight size={16} /></button>
            </form>
          </>
        )}
      </section>
      <footer className="job-apply-footer">
        <span>GORILLA GYM · FUSHË KOSOVË</span>
        <a href={tel}>{business.phone}</a>
      </footer>
    </main>
  );
}
