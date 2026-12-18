"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Menu, MessageCircle, X } from "lucide-react";
import { useState } from "react";
import { business } from "@/lib/data";

type CatalogKind = "supplements" | "machinery";
type Language = "sq" | "en";

const copy = {
  sq: {
    back: "Kthehu në shtëpi", home: "Shtëpia e evolucionit", contact: "Na kontakto", supplements: "Suplementet",
    machinery: "Makineritë", catalog: "Pajisjet e fitnesit", supplementTitle: "Mbështete progresin.",
    supplementText: "Zbulo artikujt e përzgjedhur për rutinën tënde para dhe pas stërvitjes.",
    machineryTitle: "Pajisje për çdo objektiv.", machineryText: "Eksploro makineritë dhe zonat e stërvitjes në Gorilla Gym.",
    supplementTag: "NUTRITION • RECOVERY • EVERYDAY", machineryTag: "STRENGTH • CONDITIONING • PERFORMANCE",
    ask: "Pyet në WhatsApp", equipment: "Pajisje stërvitore", footer: "Pa arsyetime. Vetëm përsëritje.",
    supplementSub: "Përzgjedhje orientuese për stërvitjen tënde", machinerySub: "Zona të dedikuara për çdo grup muskulor",
    sampleNote: "Çmimet dhe disponueshmëria mund të ndryshojnë. Na shkruaj në WhatsApp për konfirmim.",
  },
  en: {
    back: "Back to home", home: "Home of evolution", contact: "Get in touch", supplements: "Supplements",
    machinery: "Machinery", catalog: "Fitness equipment", supplementTitle: "Support your progress.",
    supplementText: "Explore selected essentials for your routine before and after training.",
    machineryTitle: "Equipment for every goal.", machineryText: "Explore the machines and training zones at Gorilla Gym.",
    supplementTag: "NUTRITION • RECOVERY • EVERYDAY", machineryTag: "STRENGTH • CONDITIONING • PERFORMANCE",
    ask: "Ask on WhatsApp", equipment: "Training equipment", footer: "No excuses. Just reps.",
    supplementSub: "Sample picks for your training routine", machinerySub: "Dedicated stations for every muscle group",
    sampleNote: "Prices and availability may change. Message us on WhatsApp to confirm.",
  },
} as const;

const supplementColors: Record<string, string> = {
  protein: "pack-blue", creatine: "pack-white", preworkout: "pack-red", isolate: "pack-silver",
  bcaa: "pack-green", omega: "pack-amber", vitamins: "pack-gold", shaker: "pack-steel",
};

export default function CatalogPage({ kind }: { kind: CatalogKind }) {
  const [lang, setLang] = useState<Language>("sq");
  const [menuOpen, setMenuOpen] = useState(false);
  const t = copy[lang];
  const isSupplements = kind === "supplements";
  const title = isSupplements ? t.supplements : t.machinery;
  const orderUrl = (name: string, price?: number) => {
    const message = lang === "sq"
      ? `Përshëndetje Gorilla Gym! Dua të pyes për ${name}${price ? ` (${price}€)` : ""}.`
      : `Hi Gorilla Gym! I'd like to ask about ${name}${price ? ` (€${price})` : ""}.`;
    return `${business.whatsapp}?text=${encodeURIComponent(message)}`;
  };

  return (
    <>
      <header className="header catalog-header">
        <Link className="brand" href="/" aria-label="Gorilla Gym home"><span className="brand-mark">G</span><span>GORILLA<span className="brand-light">GYM</span><small>FUSHË KOSOVË</small></span></Link>
        <nav className={`nav ${menuOpen ? "nav-open" : ""}`} aria-label="Main navigation">
          <Link href="/" onClick={() => setMenuOpen(false)}>{t.back}</Link>
          <a href="/supplements" onClick={() => setMenuOpen(false)} aria-current={isSupplements ? "page" : undefined}>{t.supplements}</a>
          <a href="/machinery" onClick={() => setMenuOpen(false)} aria-current={!isSupplements ? "page" : undefined}>{t.machinery}</a>
          <Link href="/careers" onClick={() => setMenuOpen(false)}>{lang === "sq" ? "Punësohu te ne" : "Careers"}</Link>
          <Link href="/staff/login" onClick={() => setMenuOpen(false)}>{lang === "sq" ? "Hyrje e ekipit" : "Team sign in"}</Link>
        </nav>
        <div className="header-actions">
          <div className="lang-switch" aria-label="Choose language"><button onClick={() => setLang("sq")} aria-pressed={lang === "sq"}>SQ</button><span>/</span><button onClick={() => setLang("en")} aria-pressed={lang === "en"}>EN</button></div>
          <a className="button button-small catalog-contact" href={orderUrl(title)} target="_blank" rel="noreferrer">{t.contact}<ArrowRight size={15}/></a>
          <button className="menu-toggle" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={18}/> : <Menu size={18}/>}</button>
        </div>
      </header>

      <main>
        <section className="catalog-hero">
          <Image src={isSupplements ? "/images/gym-social.jpg" : "/images/gym-weights.jpg"} alt={isSupplements ? "Zona e protein bar në Gorilla Gym" : "Pajisje për stërvitje force në Gorilla Gym"} fill priority sizes="100vw" className="catalog-hero-photo" />
          <div className="catalog-hero-shade" />
          <div className="catalog-hero-copy"><span className="eyebrow"><span className="live-dot"/>{isSupplements ? t.supplementTag : t.machineryTag}</span><h1>{isSupplements ? t.supplementTitle : t.machineryTitle}</h1><p>{isSupplements ? t.supplementText : t.machineryText}</p><a className="button" href="#catalog-items">{isSupplements ? t.supplements : t.equipment}<ArrowRight size={16}/></a></div>
        </section>

        <section className="section catalog-section" id="catalog-items">
          <div className="section-heading"><span className="eyebrow"><span className="eyebrow-line"/>{isSupplements ? "01 / SUPPLEMENT SHOP" : "01 / TRAINING FLOOR"}</span><h2>{title}<span className="teal-dot">.</span></h2><p>{isSupplements ? t.supplementSub : t.machinerySub}</p>{isSupplements && <p className="catalog-note">{t.sampleNote}</p>}</div>
          {isSupplements ? (
            <div className="supplement-grid">{business.supplements.map((item, i) => (
              <article className="supplement-card" key={item.name}>
                <div className="supplement-visual"><div className={`supplement-pack ${supplementColors[item.type]}`}><span className="pack-brand">GORILLA<span>GYM</span></span><span className="pack-rule"/><span className="pack-title">{item.type === "shaker" ? "MIX" : item.type === "omega" || item.type === "vitamins" ? "DAILY" : item.type.toUpperCase()}</span><span className="pack-size">{item.size}</span></div><span className="product-number">{String(i + 1).padStart(2, "0")}</span></div>
                <div className="supplement-info"><span className="product-category">{item.size} · GORILLA GYM</span><h3>{item.name}</h3><p>{lang === "sq" ? item.sq : item.en}</p><div className="product-buy"><strong>{item.price}€</strong><a href={orderUrl(item.name, item.price)} target="_blank" rel="noreferrer" aria-label={`${t.ask}: ${item.name}`}><MessageCircle size={15}/>{t.ask}</a></div></div>
              </article>
            ))}</div>
          ) : (
            <div className="machinery-grid">{business.machinery.map((item, i) => (
              <article className="machine-card" key={item.name}>
                <div className="machine-photo"><Image src={item.image} alt={item.imageAlt} fill sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw" loading="lazy"/><span className="machine-index">{String(i + 1).padStart(2, "0")}</span><span className="machine-category">{lang === "sq" ? item.category : item.categoryEn}</span></div>
                <div className="machine-info"><div><span>{t.equipment}</span><h3>{lang === "sq" ? item.sq : item.name}</h3><small className="machine-credit"><a href={item.sourceUrl} target="_blank" rel="noreferrer">{item.source}</a> · {lang === "sq" ? "Foto ilustruese" : "Representative photo"}</small></div><a href={orderUrl(lang === "sq" ? item.sq : item.name)} target="_blank" rel="noreferrer" aria-label={`${t.ask}: ${lang === "sq" ? item.sq : item.name}`}><ArrowRight size={18}/></a></div>
              </article>
            ))}</div>
          )}
          <Link className="catalog-back" href="/"><ArrowLeft size={15}/>{t.back}</Link>
        </section>
      </main>
      <footer className="footer catalog-footer"><Link className="brand" href="/"><span className="brand-mark">G</span><span>GORILLA<span className="brand-light">GYM</span><small>FUSHË KOSOVË</small></span></Link><span className="copyright">© {new Date().getFullYear()} GORILLA GYM</span><p>{t.footer}</p></footer>
    </>
  );
}
