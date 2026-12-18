"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowRight, Check, ChevronDown, Clock3, Dumbbell, Instagram, MapPin, Menu, MessageCircle, MoveUpRight, ShieldCheck, Sparkles, X } from "lucide-react";
import { business } from "@/lib/data";
import { translations } from "@/lib/translations";

type Lang = "sq" | "en";
type Plan = { days: number; price: number };
const whatsapp = (message: string) => `${business.whatsapp}?text=${encodeURIComponent(message)}`;

export default function GymSite() {
  const [lang, setLang] = useState<Lang>("sq");
  const [gender, setGender] = useState<"women" | "men">("women");
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState("");
  const [faqOpen, setFaqOpen] = useState<number | null>(0);
  const t = translations[lang];
  const dialogRef = useRef<HTMLDivElement>(null);
  const plans = business.prices[gender];
  const chatLabel = lang === "sq" ? "Hap asistentin" : "Open assistant";

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => { if (event.key === "Escape") { setModalOpen(false); setMenuOpen(false); } };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);
  useEffect(() => { if (modalOpen) dialogRef.current?.focus(); }, [modalOpen]);
  useEffect(() => {
    if (!modalOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href]');
      const first = focusable[0]; const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown", trapFocus);
    return () => { document.removeEventListener("keydown", trapFocus); previouslyFocused?.focus(); };
  }, [modalOpen]);

  const durationMonths = (days: number) => days === 365 ? 12 : days / 30;
  const planName = (days: number) => days === 1 ? t.day : days === 7 ? t.week : days === 14 ? t.weeks : `${durationMonths(days)} ${lang === "sq" ? "muaj" : durationMonths(days) === 1 ? "month" : "months"}`;
  const memberPlans = plans.slice(3);
  const quickPlans = plans.slice(0, 3);
  const rate = (plan: Plan) => (plan.price / durationMonths(plan.days)).toFixed(1).replace(/\.0$/, "");
  const askForPlan = (plan: Plan) => {
    const genderText = gender === "women" ? t.women : t.men;
    const message = lang === "sq" ? `Përshëndetje Gorilla Gym! Jam i/e interesuar për paketën ${planName(plan.days)} (${genderText} - ${plan.price}€).` : `Hi Gorilla Gym! I'm interested in the ${planName(plan.days)} plan (${genderText} - €${plan.price}).`;
    window.open(whatsapp(message), "_blank", "noopener,noreferrer");
  };
  const submitBooking = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setFormError("");
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim(); const phone = String(form.get("phone") || "").trim();
    if (!name || phone.replace(/\D/g, "").length < 7) { setFormError(t.required); return; }
    const genderValue = String(form.get("gender")); const genderLabel = genderValue === "men" ? t.men : t.women; const packageValue = String(form.get("plan") || (lang === "sq" ? "Vizitë provë" : "Trial visit"));
    void fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, phone, gender: genderLabel, plan: packageValue }) }).catch(() => {});
    const message = lang === "sq" ? `Përshëndetje Gorilla Gym! Dua të rezervoj një vizitë provë. Emri: ${name}. Telefoni: ${phone}. Gjinia: ${genderLabel}. Paketa: ${packageValue}.` : `Hi Gorilla Gym! I'd like to book a trial visit. Name: ${name}. Phone: ${phone}. Gender: ${genderLabel}. Preferred plan: ${packageValue}.`;
    window.open(whatsapp(message), "_blank", "noopener,noreferrer"); setModalOpen(false);
  };

  return <>
    <header className="header"><a className="brand" href="#top" aria-label="Gorilla Gym home"><span className="brand-mark">G</span><span>GORILLA<span className="brand-light">GYM</span><small>FUSHË KOSOVË</small></span></a>
      <nav className={`nav ${menuOpen ? "nav-open" : ""}`} aria-label="Main navigation">{t.nav.map((item, i) => <a key={item} href={["#pricing", "#space", "#protein", "#location"][i]} onClick={() => setMenuOpen(false)}>{item}</a>)}<a href="/supplements" onClick={() => setMenuOpen(false)}>{lang === "sq" ? "Suplementet" : "Supplements"}</a><a href="/machinery" onClick={() => setMenuOpen(false)}>{lang === "sq" ? "Makineritë" : "Machinery"}</a><button className="mobile-contact" onClick={() => { setModalOpen(true); setMenuOpen(false); }}>{t.contact}</button></nav>
      <div className="header-actions"><div className="lang-switch" aria-label="Choose language"><button onClick={() => setLang("sq")} aria-pressed={lang === "sq"}>SQ</button><span>/</span><button onClick={() => setLang("en")} aria-pressed={lang === "en"}>EN</button></div><button className="button button-small" onClick={() => setModalOpen(true)}>{t.contact}<ArrowRight size={15}/></button><button className="menu-toggle" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button></div>
    </header>

    <main id="top">
      <section className="hero"><Image src="/images/gym-hero.jpg" alt="Hapësirë stërvitore me pesha dhe ndriçim industrial në Gorilla Gym" fill priority sizes="100vw" className="hero-image" /><div className="hero-shade"/><div className="hero-content"><span className="eyebrow"><span className="live-dot"/>{t.eyebrow}</span><h1>{t.title}<br/><span>{t.titleAccent}</span></h1><p>{t.heroText}</p><div className="hero-badges"><span><Dumbbell size={15}/>{business.area} m² · {business.location}</span><span><Clock3 size={15}/>{business.hours.weekdays} · {lang === "sq" ? "E diel mbyllur" : "Closed Sundays"}</span></div><div className="hero-actions"><a className="button" href="#pricing">{t.prices}<ArrowRight size={17}/></a><button className="button button-ghost" onClick={() => setModalOpen(true)}>{t.trial}<MoveUpRight size={16}/></button></div></div><a className="scroll-hint" href="#stats"><ArrowDown size={15}/> SCROLL TO EXPLORE</a><div className="hero-index">01 <span>/ 04</span></div></section>

      <section className="stats" id="stats">{t.stats.map((label, i) => <div className="stat" key={label}><span className="stat-icon">{[<Dumbbell key="d"/>, <Clock3 key="c"/>, <Sparkles key="s"/>, <ShieldCheck key="h"/>][i]}</span><div><strong>{["880 m²", "06–23", "7 + 1", "Gorilla"][i]}</strong><span>{label}</span></div></div>)}</section>

      <section className="section pricing-section" id="pricing"><div className="section-heading"><span className="eyebrow"><span className="eyebrow-line"/>01 / MEMBERSHIP</span><h2>{t.pricing}<span className="teal-dot">.</span></h2><p>{t.pricingSub}</p></div><div className="pricing-tools"><div className="gender-switch" role="group" aria-label={lang === "sq" ? "Zgjidh çmimoren" : "Choose pricing"}>{(["women", "men"] as const).map(value => <button key={value} className={gender === value ? "active" : ""} onClick={() => setGender(value)} aria-pressed={gender === value}>{value === "women" ? t.women : t.men}</button>)}</div><span className="price-note">EUR <span>·</span> {lang === "sq" ? "pa tarifa të fshehta" : "no hidden fees"}</span></div>
        <div className="price-group"><div className="group-title"><span>{t.short}</span><i/></div><div className="short-grid">{quickPlans.map(plan => <article className="short-card" key={plan.days}><span>{planName(plan.days)}</span><strong>{plan.price}€</strong><button onClick={() => askForPlan(plan)} aria-label={`${t.choose}: ${planName(plan.days)}`}>{t.choose}<ArrowRight size={14}/></button></article>)}</div></div>
        <div className="price-group"><div className="group-title"><span>{t.membership}</span><i/></div><div className="plan-grid">{memberPlans.map((plan, i) => <article className={`plan-card ${i === 3 ? "plan-featured" : ""}`} key={plan.days}>{i === 3 && <span className="best-badge"><Sparkles size={12}/>{t.best}</span>}<span className="plan-duration">{planName(plan.days).toUpperCase()}</span><strong className="plan-price">{plan.price}<small>€</small></strong><span className="plan-rate">≈ {rate(plan)} {t.perMonth}</span><span className="plan-rule"/><span className="plan-detail"><Check size={14}/>{lang === "sq" ? "Qasje në palestër" : "Gym access"}</span><button className={i === 3 ? "button" : "plan-link"} onClick={() => askForPlan(plan)}>{t.choose}<ArrowRight size={15}/></button></article>)}</div></div>
      </section>

      <section className="section space-section" id="space"><div className="section-heading"><span className="eyebrow"><span className="eyebrow-line"/>02 / TRAINING FLOOR</span><h2>{t.facilities}<span className="teal-dot">.</span></h2><p>{t.facilitiesSub}</p></div><div className="zone-grid">{t.zones.map((zone, i) => <article className={`zone-card zone-${i+1}`} key={zone}><Image src={["/images/gym-weights.jpg", "/images/gym-cardio.jpg", "/images/gym-training.jpg", "/images/gym-hero.jpg"][i]} alt={zone} fill sizes="(max-width: 700px) 100vw, 50vw" loading="lazy"/><div className="zone-overlay"/><span className="zone-number">0{i+1}</span><div className="zone-copy"><span>{t.zonesText[i]}</span><h3>{zone}</h3></div><ArrowRight className="zone-arrow" size={20}/></article>)}</div></section>

      <section className="protein-section" id="protein"><div className="protein-image"><Image src="/images/gym-social.jpg" alt="Atmosfera dhe stërvitja në Gorilla Gym" fill sizes="(max-width: 700px) 100vw, 50vw" loading="lazy"/><div/></div><div className="protein-copy"><span className="eyebrow"><span className="eyebrow-line"/>03 / REFUEL</span><h2>{t.shakeTitle}</h2><p>{t.shakeText}</p><div className="stamp-card" aria-label={lang === "sq" ? "Kartelë besnikërie: shtatë shake dhe një falas" : "Loyalty card: seven shakes and one free"}>{Array.from({length:8},(_,i)=><span className={`stamp ${i === 7 ? "stamp-free" : ""}`} key={i}>{i === 7 ? <Check size={18}/> : i+1}</span>)}</div><div className="protein-foot"><Sparkles size={16}/><span>{business.shakeOffer}</span></div><span className="supplement-note">{lang === "sq" ? "DYQAN SUPLEMENTESH NË PALESTËR" : "IN-HOUSE SUPPLEMENT SHOP"}</span></div></section>

      <section className="community-section"><div className="community-copy"><span className="eyebrow"><span className="eyebrow-line"/>04 / THE PEOPLE</span><h2>{t.community}</h2><p>{t.communityText}</p><a className="text-link" href={business.instagram} target="_blank" rel="noreferrer">{t.join}<ArrowRight size={16}/></a></div><div className="community-photo"><Image src="/images/community.jpg" alt="Anëtarët e Gorilla Gym në një udhëtim ecjeje në male" fill sizes="(max-width: 700px) 100vw, 55vw" loading="lazy"/><span className="photo-caption">GORILLA GYM · COMMUNITY FIRST</span></div></section>

      <section className="section faq-section"><div className="section-heading"><span className="eyebrow"><span className="eyebrow-line"/>GOOD TO KNOW</span><h2>{t.faq}<span className="teal-dot">.</span></h2></div><div className="faq-list">{business.faq.map((item,i)=><article className={`faq-item ${faqOpen===i?"faq-active":""}`} key={item.qSq}><button aria-expanded={faqOpen===i} onClick={()=>setFaqOpen(faqOpen===i?null:i)}><span className="faq-index">0{i+1}</span><strong>{lang==="sq"?item.qSq:item.qEn}</strong><ChevronDown size={18}/></button>{faqOpen===i&&<p>{lang==="sq"?item.aSq:item.aEn}</p>}</article>)}</div></section>

      <section className="location-section" id="location"><div className="location-info"><span className="eyebrow"><span className="eyebrow-line"/>COME TRAIN WITH US</span><h2>{t.location}<span className="teal-dot">.</span></h2><div className="location-detail"><MapPin/><div><strong>Gorilla Gym</strong><span>{business.location}</span></div></div><div className="location-detail"><Clock3/><div><strong>{t.hours}</strong><span>{lang==="sq"?"E Hënë – E Shtunë":"Monday – Saturday"} · {business.hours.weekdays}<br/>{lang==="sq"?"E Diel":"Sunday"} · {t.closed}</span></div></div><a className="button" href={whatsapp(lang==="sq"?"Përshëndetje, si mund t'ju gjej?":"Hi, how can I find you?")} target="_blank" rel="noreferrer">{lang==="sq"?"Merr udhëzime":"Get directions"}<ArrowRight size={16}/></a></div><div className="map-frame"><iframe title="Map of Fushë Kosovë, Kosovo" src="https://maps.google.com/maps?q=Gorilla%20Gym%20Fush%C3%AB%20Kosov%C3%AB&t=&z=14&ie=UTF8&iwloc=&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade"/></div></section>
    </main>

    <footer className="footer"><a className="brand" href="#top"><span className="brand-mark">G</span><span>GORILLA<span className="brand-light">GYM</span><small>FUSHË KOSOVË</small></span></a><p>{t.footer}</p><div className="footer-links"><a href={business.whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={16}/>{business.phone}</a><a href={business.instagram} target="_blank" rel="noreferrer"><Instagram size={16}/>@gorillagym.fk</a></div><span className="copyright">© {new Date().getFullYear()} Gorilla Gym</span></footer>

    <GymChatWidget key={lang} lang={lang} chatLabel={chatLabel}/>

    {modalOpen&&<div className="modal-backdrop" onMouseDown={(e)=>{if(e.target===e.currentTarget)setModalOpen(false);}}><div className="booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title" ref={dialogRef} tabIndex={-1}><button className="modal-close" onClick={()=>setModalOpen(false)} aria-label={t.cancel}><X/></button><span className="eyebrow"><span className="eyebrow-line"/>GORILLA GYM</span><h2 id="booking-title">{t.modal}<span className="teal-dot">.</span></h2><p className="modal-sub">{lang==="sq"?"Na lër të dhënat dhe vazhdo bisedën në WhatsApp.":"Share your details and continue the conversation on WhatsApp."}</p><form onSubmit={submitBooking}><label>{t.name}<input name="name" autoComplete="name" required placeholder={lang==="sq"?"Emri dhe mbiemri":"Your name"}/></label><label>{t.phone}<input name="phone" type="tel" autoComplete="tel" required minLength={7} placeholder="+383 …"/></label><div className="form-row"><label>{t.gender}<select name="gender" value={gender} onChange={event=>setGender(event.target.value as "women"|"men")}><option value="women">{t.women}</option><option value="men">{t.men}</option></select></label><label>{t.plan}<select name="plan"><option value="">{lang==="sq"?"Vizitë provë":"Trial visit"}</option>{plans.map(p=><option key={p.days} value={`${planName(p.days)} · ${p.price}€`}>{planName(p.days)} · {p.price}€</option>)}</select></label></div>{formError&&<p className="form-error" role="alert">{formError}</p>}<button className="button form-submit" type="submit">{t.submit}<ArrowRight size={16}/></button></form></div></div>}
  </>;
}

function GymChatWidget({lang,chatLabel}:{lang:Lang;chatLabel:string}) {
  const t=translations[lang]; const [open,setOpen]=useState(false); const [input,setInput]=useState("");
  const [messages,setMessages]=useState<{from:"bot"|"user";text:string}[]>([{from:"bot",text:t.chatWelcome}]);
  const bottomRef=useRef<HTMLDivElement>(null);
  useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:"smooth",block:"end"});},[messages,open]);
  const reply=useMemo(()=>{
    const norm=(v:string)=>v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]/g," ");
    return (raw:string)=>{const q=norm(raw);
      if(/pause|pauz|freeze|ngri|membership policy|anetares.*pauz/.test(q))return lang==="sq"?"Na kontakto në WhatsApp për informata rreth pauzimit të anëtarësisë.":"Contact us on WhatsApp for membership pause information.";
      if(/cmim|price|cost|sa kusht|membership|anetares|bilet|pass|euro|\beur\b/.test(q)){
        const period=(days:number)=>days===1?(lang==="sq"?"1 ditë":"1 day"):days===7?(lang==="sq"?"1 javë":"1 week"):days===14?(lang==="sq"?"2 javë":"2 weeks"):days===365?(lang==="sq"?"12 muaj":"12 months"):`${days===90?3:days===180?6:12} ${lang==="sq"?"muaj":"months"}`;
        const pricing=(plans:readonly Plan[])=>plans.map(p=>`${period(p.days)} ${lang==="sq"?`${p.price}€`:`€${p.price}`}`).join(", ");
        return lang==="sq"?`Femra: ${pricing(business.prices.women)}. Meshkuj: ${pricing(business.prices.men)}.`:`Women: ${pricing(business.prices.women)}. Men: ${pricing(business.prices.men)}.`;
      }
      if(/orar|hapur|open|hour|close|sunday|diel|e diele|when/.test(q))return lang==="sq"?`Jemi hapur nga e hëna deri të shtunën, ${business.hours.weekdays}. Të dielën jemi mbyllur.`:`We're open Monday to Saturday, ${business.hours.weekdays}. Closed Sundays.`;
      if(/lok|adres|where|location|find|ku jeni|ku gjend/.test(q))return `${business.name}, ${business.location}.`;
      if(/shake|protein|suplement|supplement|bar|loyal/.test(q))return lang==="sq"?`Kemi protein shake bar: ${business.shakeOffer}. Gjithashtu kemi dyqan suplementesh në palestër.`:`We have a protein shake bar: ${business.shakeOffer}. There is also an in-house supplement shop.`;
      if(/phone|telefon|contact|whatsapp|numri/.test(q))return `${business.phone}`;
      if(/area|large|space|m2|meter|hapes|880/.test(q))return lang==="sq"?`Palestra ka ${business.area} m² hapësirë.`:`The gym has ${business.area} m² of training space.`;
      return t.unknown;
    };
  },[lang,t.unknown]);
  const send=(value=input)=>{const v=value.trim();if(!v)return;setMessages(m=>[...m,{from:"user",text:v},{from:"bot",text:reply(v)}]);setInput("");};
  const waMessage=lang==="sq"?"Përshëndetje Gorilla Gym! Kam një pyetje.":"Hi Gorilla Gym! I have a question.";
  return <><button className="chat-launcher" aria-label={chatLabel} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X size={21}/>:<MessageCircle size={21}/>}<span className="chat-pulse"/></button>{open&&<section className="chat-panel" aria-label={t.chatTitle}><header><span className="chat-avatar">G</span><div><strong>{t.chatTitle}</strong><small><i/> {lang==="sq"?"Online · përgjigje të menjëhershme":"Online · instant answers"}</small></div><button aria-label={lang==="sq"?"Mbyll chat":"Close chat"} onClick={()=>setOpen(false)}><X size={18}/></button></header><div className="chat-messages" aria-live="polite">{messages.map((m,i)=><p className={`chat-bubble ${m.from}`} key={i}>{m.text}</p>)}<div ref={bottomRef}/></div><div className="chat-chips">{t.chips.map((c,i)=>{const questions=lang==="sq"?["çmimet femra dhe meshkuj","orari","lokacioni","protein shake"]:["women and men pricing","opening hours","location","protein shake"];return <button key={c} onClick={()=>send(questions[i])}>{c}</button>;})}</div><a className="chat-whatsapp" href={whatsapp(waMessage)} target="_blank" rel="noreferrer"><MessageCircle size={14}/>{lang==="sq"?"Vazhdo në WhatsApp":"Continue on WhatsApp"}</a><form className="chat-input" onSubmit={e=>{e.preventDefault();send();}}><input value={input} onChange={e=>setInput(e.target.value)} placeholder={t.chatPlaceholder} aria-label={t.chatPlaceholder}/><button aria-label={lang==="sq"?"Dërgo":"Send"}><ArrowRight size={17}/></button></form></section>}</>;
}
