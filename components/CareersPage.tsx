"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ArrowRight, BriefcaseBusiness, Clock3, Dumbbell, Sparkles } from "lucide-react";
import { business } from "@/lib/data";

type JobRole = "receptionist" | "cleaner" | "trainer";

const roles: Record<JobRole, { sq: string; en: string; detailSq: string; detailEn: string; icon: typeof BriefcaseBusiness }> = {
  receptionist: {
    sq: "Recepcionist/e",
    en: "Receptionist",
    detailSq: "Mirëprit anëtarët dhe ndihmo në pritje.",
    detailEn: "Welcome members and help at the front desk.",
    icon: BriefcaseBusiness,
  },
  cleaner: {
    sq: "Mirëmbajtës/e",
    en: "Cleaner / maintenance",
    detailSq: "Kujdesu për pastërtinë dhe mirëmbajtjen e hapësirave.",
    detailEn: "Keep training and shared areas clean and cared for.",
    icon: Sparkles,
  },
  trainer: {
    sq: "Trajner/e fitnesi",
    en: "Fitness trainer",
    detailSq: "Ndihmo anëtarët me ushtrimet dhe qëllimet e tyre.",
    detailEn: "Support members with their training and goals.",
    icon: Dumbbell,
  },
};

export default function CareersPage() {
  const [lang, setLang] = useState<"sq" | "en">("sq");
  const sq = lang === "sq";
  const tel = `tel:${business.phone.replace(/\s/g, "")}`;

  return (
    <main className="careers-page">
      <header className="header catalog-header">
        <Link className="brand" href="/" aria-label="Gorilla Gym home">
          <span className="brand-mark">G</span>
          <span>GORILLA<span className="brand-light">GYM</span><small>FUSHË KOSOVË</small></span>
        </Link>
        <nav className="nav careers-nav">
          <Link href="/">{sq ? "Faqja kryesore" : "Home"}</Link>
          <Link href="/supplements">{sq ? "Suplementet" : "Supplements"}</Link>
          <Link href="/machinery">{sq ? "Makineritë" : "Machinery"}</Link>
        </nav>
        <div className="header-actions">
          <div className="lang-switch" aria-label="Choose language">
            <button onClick={() => setLang("sq")} aria-pressed={sq}>SQ</button>
            <span>/</span>
            <button onClick={() => setLang("en")} aria-pressed={!sq}>EN</button>
          </div>
          <Link className="button button-small" href="/login">{sq ? "Identifikohu" : "Sign in"}<ArrowRight size={15} /></Link>
        </div>
      </header>

      <section className="careers-hero">
        <Image src="/images/community.jpg" alt={sq ? "Komuniteti Gorilla Gym" : "The Gorilla Gym community"} fill priority sizes="100vw" />
        <div className="careers-shade" />
        <div className="careers-hero-copy">
          <span className="eyebrow"><span className="eyebrow-line" />GORILLA GYM · CAREERS</span>
          <h1>{sq ? <>Punësohu<br />te ne<span className="teal-dot">.</span></> : <>Work with<br />us<span className="teal-dot">.</span></>}</h1>
          <p>{sq ? "Bashkohu me ekipin që e bën Gorilla Gym më shumë se një palestër." : "Join the team that makes Gorilla Gym more than a gym."}</p>
        </div>
      </section>

      <section className="careers-content">
        <div className="section-heading">
          <span className="eyebrow"><span className="eyebrow-line" />{sq ? "MUNDËSI NË EKIP" : "JOIN THE TEAM"}</span>
          <h2>{sq ? "Pozitat e hapura" : "Open positions"}<span className="teal-dot">.</span></h2>
          <p>
            {sq
              ? "Zgjidh rolin që të përshtatet dhe plotëso aplikimin tënd online. CV-ja ruhet privatisht dhe shihet vetëm nga menaxhmenti i autorizuar."
              : "Choose a role that fits you and send your application online. Your CV is stored privately and only authorized management can review it."}
          </p>
        </div>
        <div className="career-role-grid">
          {(Object.entries(roles) as [JobRole, typeof roles[JobRole]][]).map(([key, job]) => {
            const Icon = job.icon;
            return (
              <article className="career-role-card" key={key}>
                <span className="career-role-icon"><Icon size={20} /></span>
                <span className="career-role-tag">{sq ? "PO PRANOJMË APLIKIME" : "APPLICATIONS OPEN"}</span>
                <h3>{sq ? job.sq : job.en}</h3>
                <p>{sq ? job.detailSq : job.detailEn}</p>
                <Link className="text-link" href={`/careers/apply/${key}`}>
                  {sq ? "Apliko për këtë pozicion" : "Apply for this role"}
                  <ArrowRight size={16} />
                </Link>
              </article>
            );
          })}
        </div>
        <div className="careers-callout">
          <Clock3 size={18} />
          <p>{sq ? "Ke pyetje? Na telefono në" : "Questions? Call us at"} <a href={tel}>{business.phone}</a></p>
        </div>
      </section>

      <footer className="footer catalog-footer">
        <Link className="brand" href="/">
          <span className="brand-mark">G</span>
          <span>GORILLA<span className="brand-light">GYM</span><small>FUSHË KOSOVË</small></span>
        </Link>
        <span className="copyright">© {new Date().getFullYear()} GORILLA GYM</span>
        <p>{sq ? "Pa arsyetime. Vetëm përsëritje." : "No excuses. Just reps."}</p>
      </footer>
    </main>
  );
}
