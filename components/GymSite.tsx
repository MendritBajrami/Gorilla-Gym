"use client";

import Image from "next/image";
import {
  ArrowDown,
  ArrowRight,
  ChevronDown,
  Clock3,
  Dumbbell,
  Instagram,
  MapPin,
  Menu,
  MessageCircle,
  MoveUpRight,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { business } from "@/lib/data";
import { translations, type Lang } from "@/lib/translations";

type Plan = { days: number; price: number };

const whatsapp = (message: string) => `${business.whatsapp}?text=${encodeURIComponent(message)}`;
const zoneIcons = ["/images/gym-weights.jpg", "/images/gym-cardio.jpg", "/images/gym-training.jpg", "/images/gym-hero.jpg"];

export default function GymSite() {
  const [lang, setLang] = useState<Lang>("sq");
  const [gender, setGender] = useState<"women" | "men">("women");
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState<number | null>(0);
  const [formError, setFormError] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);
  const t = translations[lang];
  const plans = business.prices[gender];
  const memberPlans = plans.slice(2);
  const chatLabel = lang === "sq" ? "Hap asistentin" : "Open assistant";

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (!modalOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setModalOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>("button, input, select, textarea, [href]");
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", trapFocus);
    return () => {
      document.removeEventListener("keydown", trapFocus);
      previouslyFocused?.focus();
    };
  }, [modalOpen]);

  const durationMonths = (days: number) => (days === 365 ? 12 : days / 30);
  const planName = (days: number) =>
    days === 1
      ? t.day
      : days === 7
        ? t.week
        : days === 14
          ? t.weeks
          : `${durationMonths(days)} ${lang === "sq" ? "muaj" : durationMonths(days) === 1 ? "month" : "months"}`;

  const choosePlan = (plan: Plan) => {
    const genderText = gender === "women" ? t.women : t.men;
    const message = lang === "sq"
      ? `Përshëndetje Gorilla Gym! Jam i/e interesuar për paketën ${planName(plan.days)} (${genderText} - ${plan.price}€).`
      : `Hi Gorilla Gym! I'm interested in the ${planName(plan.days)} plan (${genderText} - €${plan.price}).`;
    window.open(whatsapp(message), "_blank", "noopener,noreferrer");
  };

  const submitBooking = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const phone = String(form.get("phone") || "").trim();
    const genderValue = String(form.get("gender"));
    const genderLabel = genderValue === "men" ? t.men : t.women;
    const packageValue = String(form.get("plan") || (lang === "sq" ? "Vizitë prove" : "Trial visit"));
    if (name.length < 2 || phone.replace(/\D/g, "").length < 7) {
      setFormError(t.required);
      return;
    }
    const message = lang === "sq"
      ? `Përshëndetje Gorilla Gym! Dua të rezervoj një vizitë prove. Emri: ${name}. Telefoni: ${phone}. Gjinia: ${genderLabel}. Paketa: ${packageValue}.`
      : `Hi Gorilla Gym! I'd like to book a trial visit. Name: ${name}. Phone: ${phone}. Gender: ${genderLabel}. Plan: ${packageValue}.`;
    void fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, gender: genderLabel, plan: packageValue }),
      keepalive: true,
    }).catch(() => undefined);
    window.open(whatsapp(message), "_blank", "noopener,noreferrer");
    setModalOpen(false);
  };

  return (
    <>
      <header className="header">
        <a className="brand" href="#top" aria-label="Gorilla Gym home">
          <span className="brand-mark">G</span>
          <span>GORILLA<span className="brand-light">GYM</span><small>FUSHË KOSOVË</small></span>
        </a>
        <nav className={`nav ${menuOpen ? "nav-open" : ""}`} aria-label="Main navigation">
          {t.nav.map((item, i) => (
            <a key={item} href={["#pricing", "#space", "#protein", "#location"][i]} onClick={() => setMenuOpen(false)}>{item}</a>
          ))}
          <a href="/supplements" onClick={() => setMenuOpen(false)}>{lang === "sq" ? "Suplementet" : "Supplements"}</a>
          <a href="/machinery" onClick={() => setMenuOpen(false)}>{lang === "sq" ? "Makineritë" : "Machinery"}</a>
          <a href="/careers" onClick={() => setMenuOpen(false)}>{lang === "sq" ? "Punësohu te ne" : "Careers"}</a>
          <a href="/staff/login" onClick={() => setMenuOpen(false)}>{lang === "sq" ? "Hyrje e ekipit" : "Team sign in"}</a>
          <button className="mobile-contact" onClick={() => { setModalOpen(true); setMenuOpen(false); }}>{t.contact}</button>
        </nav>
        <div className="header-actions">
          <div className="lang-switch" aria-label="Choose language">
            <button onClick={() => setLang("sq")} aria-pressed={lang === "sq"}>SQ</button>
            <span>/</span>
            <button onClick={() => setLang("en")} aria-pressed={lang === "en"}>EN</button>
          </div>
          <a className="account-link" href="/login">{lang === "sq" ? "Hyrje" : "Sign in"}</a>
          <button className="button button-small" onClick={() => setModalOpen(true)}>{t.contact}<ArrowRight size={15} /></button>
          <button
            className="menu-toggle"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <Image
            src="/images/gym-hero.jpg"
            alt="Hapësirë stërvitore me pesha dhe ndriçim industrial në Gorilla Gym"
            fill
            priority
            sizes="100vw"
            className="hero-image"
          />
          <div className="hero-shade" />
          <div className="hero-content">
            <span className="eyebrow"><span className="live-dot" />{t.eyebrow}</span>
            <h1>{t.title}<br /><span>{t.titleAccent}</span></h1>
            <p>{t.heroText}</p>
            <div className="hero-badges">
              <span><Dumbbell size={15} />{business.area} m² · {business.location}</span>
              <span><Clock3 size={15} />{business.hours.weekdays} · {lang === "sq" ? "E diel mbyllur" : "Closed Sundays"}</span>
            </div>
            <div className="hero-actions">
              <a className="button" href="#pricing">{t.prices}<ArrowRight size={17} /></a>
              <button className="button button-ghost" onClick={() => setModalOpen(true)}>{t.trial}<MoveUpRight size={16} /></button>
            </div>
          </div>
          <a className="scroll-hint" href="#stats"><ArrowDown size={15} /> SCROLL TO EXPLORE</a>
          <div className="hero-index">01 <span>/ 04</span></div>
        </section>

        <div className="stats-strip" id="stats">
          {t.stats.map((label, i) => (
            <div className="stat" key={label}>
              <strong>{[business.area, "06:00", "7+1", "100%"][i]}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>

        <section className="section pricing-section" id="pricing">
          <div className="section-heading">
            <span className="eyebrow"><span className="eyebrow-line" />01 / MEMBERSHIP</span>
            <h2>{t.pricing}<span className="teal-dot">.</span></h2>
            <p>{t.pricingSub}</p>
          </div>
          <div className="gender-switch">
            <button className={gender === "women" ? "active" : ""} onClick={() => setGender("women")}>{t.women}</button>
            <button className={gender === "men" ? "active" : ""} onClick={() => setGender("men")}>{t.men}</button>
          </div>
          <div className="price-group">
            <div className="group-title"><span>{t.short}</span><i /></div>
            <div className="mini-price-grid">
              {plans.slice(0, 2).map((plan) => (
                <button className="mini-price-card" key={plan.days} onClick={() => choosePlan(plan)}>
                  <div>
                    <span className="mini-days">{planName(plan.days)}</span>
                    <span className="mini-name">{t.short}</span>
                  </div>
                  <div className="mini-right"><strong>{plan.price}€</strong><ArrowRight size={18} /></div>
                </button>
              ))}
            </div>
          </div>
          <div className="price-group">
            <div className="group-title"><span>{t.membership}</span><i /></div>
            <div className="plan-grid">
              {memberPlans.map((plan, i) => (
                <article className={`plan-card ${i === 3 ? "plan-featured" : ""}`} key={plan.days}>
                  {i === 3 && <span className="best-value">{t.best}</span>}
                  <p className="plan-duration">{planName(plan.days)}</p>
                  <p className="plan-price">{plan.price}<small>€</small></p>
                  <p className="plan-per">{Math.round(plan.price / durationMonths(plan.days))}{t.perMonth}</p>
                  <button className="plan-cta" onClick={() => choosePlan(plan)}>{t.choose}<ArrowRight size={15} /></button>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section space-section" id="space">
          <div className="section-heading">
            <span className="eyebrow"><span className="eyebrow-line" />02 / THE SPACE</span>
            <h2>{t.facilities}<span className="teal-dot">.</span></h2>
            <p>{t.facilitiesSub}</p>
          </div>
          <div className="space-grid">
            {t.zones.map((zone, i) => (
              <article className="space-card" key={zone}>
                <Image
                  src={zoneIcons[i]}
                  alt={zone}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 25vw"
                  loading="lazy"
                />
                <div className="space-card-overlay" />
                <div className="space-card-copy">
                  <span>0{i + 1}</span>
                  <h3>{zone}</h3>
                  <p>{t.zonesText[i]}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="protein-section" id="protein">
          <div className="protein-image">
            <Image src="/images/gym-social.jpg" alt="Atmosfera dhe stërvitja në Gorilla Gym" fill sizes="(max-width: 700px) 100vw, 50vw" loading="lazy" />
            <div />
          </div>
          <div className="protein-copy">
            <span className="eyebrow"><span className="eyebrow-line" />03 / PROTEIN BAR</span>
            <h2>{t.shakeTitle}</h2>
            <p>{t.shakeText}</p>
            <div className="stamp-row">
              {Array.from({ length: 8 }, (_, i) => (
                <span className={i < 7 ? "stamp stamp-done" : "stamp stamp-free"} key={i}>
                  {i < 7 ? <Dumbbell size={16} /> : "FREE"}
                </span>
              ))}
            </div>
            <p className="protein-note">7+1 LOYALTY CARD</p>
          </div>
        </section>

        <section className="section community-section">
          <div className="community-copy">
            <span className="eyebrow"><span className="eyebrow-line" />COMMUNITY</span>
            <h2>{t.community}<span className="teal-dot">.</span></h2>
            <p>{t.communityText}</p>
            <a className="button" href={business.instagram} target="_blank" rel="noreferrer">{t.join}<Instagram size={16} /></a>
          </div>
          <div className="community-image">
            <Image src="/images/community.jpg" alt="Komuniteti i Gorilla Gym në Fushë Kosovë" fill sizes="(max-width: 900px) 100vw, 45vw" loading="lazy" />
            <span>100%<small>HARDCORE</small></span>
          </div>
        </section>

        <section className="section faq-section">
          <div className="section-heading">
            <span className="eyebrow"><span className="eyebrow-line" />GOOD TO KNOW</span>
            <h2>{t.faq}<span className="teal-dot">.</span></h2>
          </div>
          <div className="faq-list">
            {business.faq.map((item, i) => (
              <article className={`faq-item ${faqOpen === i ? "faq-active" : ""}`} key={item.qSq}>
                <button aria-expanded={faqOpen === i} onClick={() => setFaqOpen(faqOpen === i ? null : i)}>
                  <span className="faq-index">0{i + 1}</span>
                  <strong>{lang === "sq" ? item.qSq : item.qEn}</strong>
                  <ChevronDown size={18} />
                </button>
                {faqOpen === i && <p>{lang === "sq" ? item.aSq : item.aEn}</p>}
              </article>
            ))}
          </div>
        </section>

        <section className="location-section" id="location">
          <div className="location-info">
            <span className="eyebrow"><span className="eyebrow-line" />COME TRAIN WITH US</span>
            <h2>{t.location}<span className="teal-dot">.</span></h2>
            <div className="location-detail">
              <MapPin />
              <div><strong>Gorilla Gym</strong><span>{business.location}</span></div>
            </div>
            <div className="location-detail">
              <Clock3 />
              <div>
                <strong>{t.hours}</strong>
                <span>
                  {lang === "sq" ? "E Hënë – E Shtunë" : "Monday – Saturday"} · {business.hours.weekdays}
                  <br />
                  {lang === "sq" ? "E Diel" : "Sunday"} · {t.closed}
                </span>
              </div>
            </div>
            <a
              className="button"
              href={whatsapp(lang === "sq" ? "Përshëndetje, si mund t'ju gjej?" : "Hi, how can I find you?")}
              target="_blank"
              rel="noreferrer"
            >
              {lang === "sq" ? "Merr udhëzime" : "Get directions"}
              <ArrowRight size={16} />
            </a>
          </div>
          <div className="map-frame">
            <iframe
              title="Map of Fushë Kosovë, Kosovo"
              src="https://maps.google.com/maps?q=Gorilla%20Gym%20Fush%C3%AB%20Kosov%C3%AB&t=&z=14&ie=UTF8&iwloc=&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </section>
      </main>

      <footer className="footer">
        <a className="brand" href="#top">
          <span className="brand-mark">G</span>
          <span>GORILLA<span className="brand-light">GYM</span><small>FUSHË KOSOVË</small></span>
        </a>
        <p>{t.footer}</p>
        <div className="footer-links">
          <a href={business.whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={16} />{business.phone}</a>
          <a href={business.instagram} target="_blank" rel="noreferrer"><Instagram size={16} />@gorillagym.fk</a>
          <a href="/careers">{lang === "sq" ? "Punësohu te ne" : "Careers"}</a>
          <a href="/login">{lang === "sq" ? "Profili im" : "My profile"}</a>
          <a href="/staff/login">{lang === "sq" ? "Hyrje e ekipit" : "Team sign in"}</a>
        </div>
        <span className="copyright">© {new Date().getFullYear()} Gorilla Gym</span>
      </footer>

      <GymChatWidget key={lang} lang={lang} chatLabel={chatLabel} />

      {modalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalOpen(false); }}>
          <div className="booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title" ref={dialogRef} tabIndex={-1}>
            <button className="modal-close" onClick={() => setModalOpen(false)} aria-label={t.cancel}><X /></button>
            <span className="eyebrow"><span className="eyebrow-line" />GORILLA GYM</span>
            <h2 id="booking-title">{t.modal}<span className="teal-dot">.</span></h2>
            <p className="modal-sub">
              {lang === "sq"
                ? "Na lër të dhënat dhe vazhdo bisedën në WhatsApp."
                : "Share your details and continue the conversation on WhatsApp."}
            </p>
            <form onSubmit={submitBooking}>
              <label>{t.name}<input name="name" autoComplete="name" required placeholder={lang === "sq" ? "Emri dhe mbiemri" : "Your name"} /></label>
              <label>{t.phone}<input name="phone" type="tel" autoComplete="tel" required minLength={7} placeholder="+383 …" /></label>
              <div className="form-row">
                <label>{t.gender}
                  <select name="gender" value={gender} onChange={(event) => setGender(event.target.value as "women" | "men")}>
                    <option value="women">{t.women}</option>
                    <option value="men">{t.men}</option>
                  </select>
                </label>
                <label>{t.plan}
                  <select name="plan">
                    <option value="">{lang === "sq" ? "Vizitë prove" : "Trial visit"}</option>
                    {plans.map((plan) => (
                      <option key={plan.days} value={`${planName(plan.days)} · ${plan.price}€`}>{planName(plan.days)} · {plan.price}€</option>
                    ))}
                  </select>
                </label>
              </div>
              {formError && <p className="form-error" role="alert">{formError}</p>}
              <button className="button form-submit" type="submit">{t.submit}<ArrowRight size={16} /></button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

function GymChatWidget({ lang, chatLabel }: { lang: Lang; chatLabel: string }) {
  const t = translations[lang];
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [messages, setMessages] = useState<{ from: "bot" | "user"; text: string }[]>([{ from: "bot", text: t.chatWelcome }]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, open]);

  const answer = (question: string) => {
    const q = question
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/q/g, "k")
      .trim();
    if (/price|cmim|koston|kushton|cost|membership|muaj|month|year|vit|qmim|pagesa/.test(q)) {
      const period = (days: number) =>
        days === 1
          ? lang === "sq" ? "1 ditë" : "1 day"
          : days === 7
            ? lang === "sq" ? "1 javë" : "1 week"
            : days === 14
              ? lang === "sq" ? "2 javë" : "2 weeks"
              : days === 365
                ? lang === "sq" ? "12 muaj" : "12 months"
                : `${days === 90 ? 3 : days === 180 ? 6 : 12} ${lang === "sq" ? "muaj" : "months"}`;
      const pricing = (plans: readonly Plan[]) => plans.map((plan) => `${period(plan.days)} ${lang === "sq" ? `${plan.price}€` : `€${plan.price}`}`).join(", ");
      return lang === "sq"
        ? `Femra: ${pricing(business.prices.women)}. Meshkuj: ${pricing(business.prices.men)}.`
        : `Women: ${pricing(business.prices.women)}. Men: ${pricing(business.prices.men)}.`;
    }
    if (/orar|hapur|open|hour|close|sunday|diel|e diele|when/.test(q)) {
      return lang === "sq"
        ? `Jemi hapur nga e hëna deri të shtunën, ${business.hours.weekdays}. Të dielën jemi mbyllur.`
        : `We're open Monday to Saturday, ${business.hours.weekdays}. Closed Sundays.`;
    }
    if (/ku|where|location|fushe|kosov|adresa|address|map/.test(q)) {
      return lang === "sq"
        ? `Jemi në ${business.location}. Na shkruaj në WhatsApp për udhëzime.`
        : `We're in ${business.location}. Message us on WhatsApp for directions.`;
    }
    if (/shake|protein|suplement|supplement|bar|loyal/.test(q)) {
      return lang === "sq"
        ? `Kemi protein shake bar: ${business.shakeOffer}. Gjithashtu kemi dyqan suplementesh në palestër.`
        : `We have a protein shake bar: ${business.shakeOffer}. There is also an in-house supplement shop.`;
    }
    if (/phone|telefon|contact|whatsapp|instagram|call/.test(q)) {
      return lang === "sq"
        ? `Mund të na telefonosh në ${business.phone} ose të na shkruash në WhatsApp.`
        : `Call us at ${business.phone} or message us on WhatsApp.`;
    }
    if (/pause|pauz|freeze|ngri|membership policy|anetares.*pauz/.test(q)) {
      return lang === "sq"
        ? "Na kontakto në WhatsApp për informata rreth pauzimit të anëtarësisë."
        : "Contact us on WhatsApp for membership pause information.";
    }
    if (/area|large|space|m2|meter|hapes|880/.test(q)) {
      return lang === "sq"
        ? `Palestra ka ${business.area} m² hapësirë.`
        : `The gym has ${business.area} m² of training space.`;
    }
    if (/trial|prov|vizit|rezerv/.test(q)) {
      return lang === "sq"
        ? "Mund të rezervosh një vizitë prove me butonin \"Provo palestrën\" ose në WhatsApp."
        : "Use the \"Try the gym\" button or WhatsApp to book a trial visit.";
    }
    return t.unknown;
  };

  const send = (value: string) => {
    const question = value.trim();
    if (!question) return;
    setMessages((current) => [...current, { from: "user", text: question }, { from: "bot", text: answer(question) }]);
    setText("");
  };

  const waMessage = lang === "sq" ? "Përshëndetje Gorilla Gym! Kam një pyetje." : "Hi Gorilla Gym! I have a question.";

  return (
    <>
      <button className="chat-launcher" aria-label={chatLabel} aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <X size={21} /> : <MessageCircle size={21} />}
        <span className="chat-pulse" />
      </button>
      {open && (
        <section className="chat-panel" aria-label={t.chatTitle}>
          <div className="chat-head">
            <span className="brand-mark chat-mark">G</span>
            <div><strong>{t.chatTitle}</strong><span>Online · Fushë Kosovë</span></div>
          </div>
          <div className="chat-messages" aria-live="polite">
            {messages.map((message, i) => (
              <p className={`chat-message ${message.from}`} key={i}>{message.text}</p>
            ))}
            <div ref={bottomRef} />
          </div>
          <div className="chat-chips">
            {t.chips.map((chip) => <button key={chip} onClick={() => send(chip)}>{chip}</button>)}
          </div>
          <form className="chat-form" onSubmit={(event) => { event.preventDefault(); send(text); }}>
            <input value={text} onChange={(event) => setText(event.target.value)} placeholder={t.chatPlaceholder} aria-label={t.chatPlaceholder} />
            <button type="submit" aria-label="Send"><ArrowRight size={16} /></button>
          </form>
          <a className="chat-whatsapp" href={whatsapp(waMessage)} target="_blank" rel="noreferrer">WhatsApp</a>
        </section>
      )}
    </>
  );
}
