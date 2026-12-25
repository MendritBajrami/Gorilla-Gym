"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BadgeCheck, CalendarDays, Dumbbell, LogOut, Printer, ShieldCheck, UserRound } from "lucide-react";
import { business } from "@/lib/data";
import { authClient } from "@/lib/auth/client";

type ProfileData = {
  user: { full_name: string; email: string; phone: string; fitness_id: string; role: string; gender?: "" | "women" | "men" };
  currentMembership: { plan_name: string; price_eur: number; starts_on: string; ends_on: string; days_left: number } | null;
  history: Array<{ plan_name: string; price_eur: number; starts_on: string; ends_on: string; status: string }>;
  requests: Array<{
    id: number;
    request_type: string;
    plan_name: string;
    duration_days: number;
    price_eur: number;
    status: string;
    created_at: string;
  }>;
};

const sq = {
  profile: "Profili im",
  welcome: "Mirë se erdhe",
  personal: "Të dhënat personale",
  edit: "Ruaj ndryshimet",
  current: "ANËTARËSIA AKTUALE",
  noPlan: "Nuk ka plan aktiv",
  days: "ditë të mbetura",
  until: "Vlen deri më",
  fitnessId: "FITNESS ID",
  renew: "Kërko rinovim",
  upgrade: "Kërko plan tjetër",
  chooseType: "Lloji i kërkesës",
  choosePlan: "Përzgjedh planin",
  gender: "Gjinia",
  duration: "Kohëzgjatja",
  send: "Dërgo kërkesën te pronari",
  requests: "Kërkesat e mia",
  history: "Historiku i anëtarësisë",
  pending: "Në pritje të miratimit",
  approved: "Miratuar",
  rejected: "Refuzuar",
  new: "Anëtarësi e re",
  renewal: "Rinovim",
  upgradeType: "Ndryshim plani",
  men: "Meshkuj",
  women: "Femra",
  logout: "Dil nga llogaria",
  home: "Faqja kryesore",
  loading: "Po hapet profili...",
  saved: "Profili u ruajt.",
  error: "Ndodhi një gabim. Provo përsëri.",
  note: "Shënim për pronarin (opsional)",
  planRequired: "Zgjidh një plan.",
  email: "Email",
  phone: "Telefoni",
  fullName: "Emri dhe mbiemri",
  member: "ANËTARI",
  active: "AKTIVE",
  print: "Printo / ruaj PDF",
  noPlanHint: "Dërgo kërkesë për anëtarësi për të filluar.",
  noRequests: "Nuk ke dërguar ende kërkesa.",
  noHistory: "Anëtarësitë e miratuara shfaqen këtu.",
  daysShort: "ditë",
};

const en = {
  profile: "My profile",
  welcome: "Welcome",
  personal: "Personal details",
  edit: "Save changes",
  current: "CURRENT MEMBERSHIP",
  noPlan: "No active plan",
  days: "days left",
  until: "Valid through",
  fitnessId: "FITNESS ID",
  renew: "Request renewal",
  upgrade: "Request another plan",
  chooseType: "Request type",
  choosePlan: "Choose a plan",
  gender: "Gender",
  duration: "Package",
  send: "Send request to owner",
  requests: "My requests",
  history: "Membership history",
  pending: "Waiting for approval",
  approved: "Approved",
  rejected: "Declined",
  new: "New membership",
  renewal: "Renewal",
  upgradeType: "Plan change",
  men: "Men",
  women: "Women",
  logout: "Sign out",
  home: "Home page",
  loading: "Loading your profile...",
  saved: "Profile saved.",
  error: "Something went wrong. Try again.",
  note: "Note for the owner (optional)",
  planRequired: "Choose a plan.",
  email: "Email",
  phone: "Phone",
  fullName: "Full name",
  member: "MEMBER",
  active: "ACTIVE",
  print: "Print / save PDF",
  noPlanHint: "Send a membership request to get started.",
  noRequests: "You haven't sent any requests yet.",
  noHistory: "Approved memberships will appear here.",
  daysShort: "days",
};

const statusLabel = (status: string, copy: typeof sq) =>
  status === "approved" ? copy.approved : status === "rejected" ? copy.rejected : copy.pending;

const displayPlanName = (value: string) => value.replace(/^(?:Women|Men)\s*\?\s*/i, "").replace(/\s\?\s/g, " — ");

export default function MemberProfile() {
  const router = useRouter();
  const [lang, setLang] = useState<"sq" | "en">("sq");
  const t = lang === "sq" ? sq : en;
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [duration, setDuration] = useState(30);
  const [requestType, setRequestType] = useState<"new" | "renewal" | "upgrade">("new");
  const [note, setNote] = useState("");
  const [profileGenderDraft, setProfileGenderDraft] = useState<"" | "women" | "men">("");
  const gender = profile?.user.gender === "men" ? "men" : profile?.user.gender === "women" ? "women" : "";
  const plans = useMemo(() => (gender ? business.prices[gender] : []), [gender]);
  const selectedPlan = useMemo(() => plans.find((plan) => plan.days === duration), [duration, plans]);

  const load = useCallback(async () => {
    const response = await fetch("/api/me", { cache: "no-store" });
    if (response.status === 401) {
      router.replace("/login");
      return;
    }
    if (!response.ok) throw new Error(t.error);
    const data = await response.json() as ProfileData;
    setProfile(data);
    setFullName(data.user.full_name);
    setPhone(data.user.phone);
    setRequestType(data.currentMembership ? "renewal" : "new");
  }, [router, t.error]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load().catch((reason: unknown) => setError(reason instanceof Error ? reason.message : t.error));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load, t.error]);

  const saveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, phone, ...(profile?.user.gender ? {} : { gender: profileGenderDraft }) }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || t.error);
      setMessage(t.saved);
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.error);
    } finally {
      setBusy(false);
    }
  };

  const sendRequest = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    if (!selectedPlan) {
      setError(t.planRequired);
      setBusy(false);
      return;
    }
    try {
      const response = await fetch("/api/membership-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestType, gender, durationDays: duration, note }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || t.error);
      setMessage(t.pending);
      setNote("");
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.error);
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    await authClient.signOut();
    router.replace("/");
  };

  const fmt = (value: string) =>
    new Intl.DateTimeFormat(lang === "sq" ? "sq-XK" : "en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(`${value}T00:00:00`));

  if (!profile) return <main className="portal-shell"><p role="status">{error || t.loading}</p></main>;

  return (
    <main className="portal-shell">
      <header className="portal-header">
        <Link className="brand" href="/" aria-label="Gorilla Gym">
          <span className="brand-mark">G</span>
          <span>GORILLA<span className="brand-light">GYM</span><small>FUSHË KOSOVË</small></span>
        </Link>
        <div className="portal-actions">
          <div className="lang-switch" aria-label="Choose language">
            <button onClick={() => setLang("sq")} aria-pressed={lang === "sq"}>SQ</button>
            <span>/</span>
            <button onClick={() => setLang("en")} aria-pressed={lang === "en"}>EN</button>
          </div>
          <button className="portal-signout" onClick={signOut}><LogOut size={15} />{t.logout}</button>
        </div>
      </header>

      <div className="portal-content">
        <div className="portal-title">
          <div>
            <span className="eyebrow"><span className="eyebrow-line" />MEMBER AREA</span>
            <h1>{t.profile}<span className="teal-dot">.</span></h1>
            <p>{t.welcome}, {profile.user.full_name || profile.user.email}</p>
          </div>
          <Link className="text-link" href="/">{t.home}<ArrowRight size={15} /></Link>
        </div>

        <div className="fitness-card-actions">
          <button className="button button-ghost" onClick={() => window.print()}><Printer size={15} />{t.print}</button>
        </div>
        <section className="fitness-card" aria-label={t.fitnessId}>
          <div className="fitness-card-top">
            <Image
              className="fitness-logo-image"
              src="/images/gorilla-logo.svg"
              alt="Gorilla Gym"
              width={190}
              height={46}
              unoptimized
            />
            <span className="fitness-card-tag">{t.fitnessId}</span>
          </div>
          <div className="fitness-card-divider" />
          <div className="fitness-card-body">
            <div className="fitness-card-person">
              <span className="fitness-card-label">{t.member}</span>
              <strong>{profile.user.full_name || "Gorilla Member"}</strong>
              <span>{profile.user.email}</span>
              <b>{profile.user.fitness_id}</b>
            </div>
            <div className="fitness-card-status">
              <span className={`membership-status ${profile.currentMembership ? "is-active" : "is-inactive"}`}>
                <i />{profile.currentMembership ? t.active : t.noPlan.toUpperCase()}
              </span>
              <span>{profile.currentMembership ? displayPlanName(profile.currentMembership.plan_name) : t.noPlan}</span>
              {profile.currentMembership && (
                <>
                  <strong>{profile.currentMembership.days_left} <small>{t.days}</small></strong>
                  <span>{t.until} {fmt(profile.currentMembership.ends_on)}</span>
                </>
              )}
            </div>
          </div>
          <div className="fitness-card-barcode" aria-hidden="true">
            <span>
              {Array.from({ length: 50 }, (_, i) => (
                <i
                  key={i}
                  style={{ width: `${i % 5 === 0 ? 3 : i % 3 === 0 ? 2 : 1}px`, opacity: i % 4 === 0 ? 0.5 : 0.95 }}
                />
              ))}
            </span>
            <small>{profile.user.fitness_id}</small>
          </div>
        </section>

        <div className="portal-grid">
          <section className="portal-panel">
            <div className="portal-panel-title"><UserRound size={18} /><h2>{t.personal}</h2></div>
            <form className="portal-form" onSubmit={saveProfile}>
              <label>{t.fullName}<input required minLength={2} value={fullName} onChange={(event) => setFullName(event.target.value)} /></label>
              <label>{t.email}<input value={profile.user.email} readOnly /></label>
              <label>{t.phone}<input required type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
              <label>{t.gender}
                {gender ? (
                  <input value={gender === "men" ? t.men : t.women} readOnly />
                ) : (
                  <select value={profileGenderDraft} onChange={(event) => setProfileGenderDraft(event.target.value as "" | "women" | "men")}>
                    <option value="">{lang === "sq" ? "Zgjidh gjininë" : "Select gender"}</option>
                    <option value="women">{t.women}</option>
                    <option value="men">{t.men}</option>
                  </select>
                )}
              </label>
              <button className="button" disabled={busy}>{busy ? "..." : t.edit}<ArrowRight size={15} /></button>
            </form>
          </section>

          <section className="portal-panel">
            <div className="portal-panel-title"><CalendarDays size={18} /><h2>{t.current}</h2></div>
            {profile.currentMembership ? (
              <div className="active-plan">
                <span>{displayPlanName(profile.currentMembership.plan_name)}</span>
                <strong>{profile.currentMembership.days_left}<small> {t.daysShort}</small></strong>
                <p>{t.until} {fmt(profile.currentMembership.ends_on)}</p>
              </div>
            ) : (
              <div className="no-plan">
                <ShieldCheck size={22} />
                <span>{t.noPlan}</span>
                <small>{t.noPlanHint}</small>
              </div>
            )}
            <form className="portal-form membership-request-form" onSubmit={sendRequest}>
              <label>
                {t.chooseType}
                <select value={requestType} onChange={(event) => setRequestType(event.target.value as typeof requestType)}>
                  {!profile.currentMembership && <option value="new">{t.new}</option>}
                  {profile.currentMembership && <option value="renewal">{t.renewal}</option>}
                  {profile.currentMembership && <option value="upgrade">{t.upgradeType}</option>}
                </select>
              </label>
              <div className="portal-form-row">
                <label>
                  {t.gender}
                  <input value={gender === "men" ? t.men : gender === "women" ? t.women : "?"} readOnly />
                </label>
                <label>
                  {t.duration}
                  <select value={duration} onChange={(event) => setDuration(Number(event.target.value))}>
                    {plans.map((plan) => (
                      <option key={plan.days} value={plan.days}>{plan.days} {lang === "sq" ? "ditë" : "days"} — {plan.price}€</option>
                    ))}
                  </select>
                </label>
              </div>
              <label>{t.note}<textarea rows={2} maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} /></label>
              <button className="button" disabled={busy || !gender}>{t.send}<ArrowRight size={15} /></button>
            </form>
          </section>
        </div>

        {message && <p className="portal-message" role="status">{message}</p>}
        {error && <p className="auth-error" role="alert">{error}</p>}

        <section className="portal-panel portal-list-panel">
          <div className="portal-panel-title"><BadgeCheck size={18} /><h2>{t.requests}</h2></div>
          {profile.requests.length ? (
            <div className="portal-list">
              {profile.requests.map((request) => (
                <div className="portal-list-row" key={request.id}>
                  <div>
                    <strong>{displayPlanName(request.plan_name)}</strong>
                    <span>
                      {request.request_type === "new" ? t.new : request.request_type === "renewal" ? t.renewal : t.upgradeType}
                      {" · "}{fmt(request.created_at.slice(0, 10))}
                    </span>
                  </div>
                  <span className={`request-pill ${request.status}`}>{statusLabel(request.status, t)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="portal-empty">{t.noRequests}</p>
          )}
        </section>

        <section className="portal-panel portal-list-panel">
          <div className="portal-panel-title"><Dumbbell size={18} /><h2>{t.history}</h2></div>
          {profile.history.length ? (
            <div className="portal-list">
              {profile.history.map((item, i) => (
                <div className="portal-list-row" key={`${item.starts_on}-${i}`}>
                  <div>
                    <strong>{displayPlanName(item.plan_name)}</strong>
                    <span>{fmt(item.starts_on)} · {fmt(item.ends_on)}</span>
                  </div>
                  <span className={`request-pill ${item.status}`}>
                    {item.status === "active" ? (lang === "sq" ? "Aktive" : "Active") : item.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="portal-empty">{t.noHistory}</p>
          )}
        </section>
      </div>
    </main>
  );
}
