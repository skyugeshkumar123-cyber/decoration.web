import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  Menu, X, MapPin, Phone, MessageCircle, ChevronLeft, ChevronRight,
  Image as ImageIcon, Trash2, Edit2, Plus, LogOut, LayoutDashboard,
  Images, Inbox, Check, ArrowRight,  Eye, Sparkles,
  Search as SearchIcon, Calendar, MapPinned, User, MessageSquare
} from "lucide-react";

/* ============================================================================
   KAAVIYAA DECORATURS — event decoration site (frontend-only demo)
   Design language: warm ivory + deep maroon + brushed gold, a restrained
   nod to South-Indian wedding decor (kolam line-motifs as dividers) rather
   than literal stock imagery. Real photos are represented by clearly
   labelled placeholder plates until the client supplies actual work.
   ---------------------------------------------------------------------------
   PERSISTENCE NOTE FOR THE DEVELOPER (YNIV Technologies):
   The brief asks for localStorage. Browser localStorage/sessionStorage are
   disabled inside the Claude.ai artifact sandbox, so this demo persists
   gallery images + enquiries with Claude's artifact `window.storage` API
   instead (same shape, same idea — get/set/delete by key, JSON in/out).
   When you move this code into a real Vite/CRA/Next project, swap the
   three functions in the `store` object below for plain
   `localStorage.getItem/setItem` calls — every call site stays identical.
   ========================================================================= */

const store = {
  async get(key, fallback) {
    try {
      const res = await window.storage.get(key, false);
      return res ? JSON.parse(res.value) : fallback;
    } catch {
      return fallback;
    }
  },
  async set(key, value) {
    try {
      await window.storage.set(key, JSON.stringify(value), false);
    } catch {
      /* best-effort */
    }
  },
};

/* ---------------------------------- data --------------------------------- */

const CATEGORIES = ["Wedding", "Reception", "Engagement", "Birthday", "Baby Shower", "Corporate"];

const CATEGORY_TONE = {
  Wedding: { a: "#7C2F35", b: "#B2555C" },
  Reception: { a: "#5E2027", b: "#8C3B3B" },
  Engagement: { a: "#9C6B2F", b: "#C79A56" },
  Birthday: { a: "#8C4A2F", b: "#C77A4A" },
  "Baby Shower": { a: "#5A6B4F", b: "#8CA37B" },
  Corporate: { a: "#3E4A5C", b: "#6C7E8C" },
};

const SEED_GALLERY = [
  { id: "seed-1", title: "Rosewood Mandap", category: "Wedding", description: "", tall: true },
  { id: "seed-2", title: "Ivory & Gold Stage", category: "Wedding", description: "", tall: false },
  { id: "seed-3", title: "Reception Backdrop", category: "Reception", description: "", tall: false },
  { id: "seed-4", title: "Floating Floral Reception", category: "Reception", description: "", tall: true },
  { id: "seed-5", title: "Ring Ceremony Arch", category: "Engagement", description: "", tall: false },
  { id: "seed-6", title: "Pastel Engagement Table", category: "Engagement", description: "", tall: false },
  { id: "seed-7", title: "Balloon Garden Birthday", category: "Birthday", description: "", tall: true },
  { id: "seed-8", title: "Themed Kids Birthday", category: "Birthday", description: "", tall: false },
  { id: "seed-9", title: "Baby Shower Canopy", category: "Baby Shower", description: "", tall: false },
  { id: "seed-10", title: "Pastel Baby Shower Table", category: "Baby Shower", description: "", tall: true },
  { id: "seed-11", title: "Corporate Stage Setup", category: "Corporate", description: "", tall: false },
  { id: "seed-12", title: "Product Launch Backdrop", category: "Corporate", description: "", tall: false },
];

const NAV = [
  { label: "Home", id: "home" },
  { label: "About", id: "about" },
  { label: "Services", id: "services" },
  { label: "Gallery", id: "gallery" },
  { label: "Events", id: "events" },
  { label: "Contact", id: "contact" },
];

const WHATSAPP_NUMBER = "91XXXXXXXXXX"; // TODO(client): replace with real WhatsApp number
const PHONE_NUMBER = "+91 XXXXX XXXXX"; // TODO(client): replace with real phone number

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "kaaviyaa2026"; // TODO(dev): move to env / real auth before launch

/* ------------------------------- fonts / base ---------------------------- */

function GlobalStyle() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,500&family=Manrope:wght@400;500;600;700&display=swap');

      .kd-root {
        --ivory: #FBF6EF;
        --ivory-deep: #F3EBDD;
        --ink: #2A2118;
        --ink-soft: #5B5045;
        --maroon: #7C2F35;
        --maroon-dark: #5E2027;
        --gold: #BE9552;
        --gold-soft: #D8BD8B;
        --line: #E2D5C0;
        font-family: 'Manrope', sans-serif;
        background: var(--ivory);
        color: var(--ink);
        -webkit-font-smoothing: antialiased;
      }
      .kd-serif { font-family: 'Cormorant Garamond', serif; }
      .kd-root * { box-sizing: border-box; }
      .kd-root ::selection { background: var(--gold-soft); color: var(--maroon-dark); }
      .kd-fade { animation: kdFade .7s ease both; }
      @keyframes kdFade { from { opacity:0; transform: translateY(14px);} to {opacity:1; transform:none;} }
      .kd-reveal { opacity:0; transform: translateY(24px); transition: opacity .7s ease, transform .7s ease; }
      .kd-reveal.kd-in { opacity:1; transform:none; }
      .kd-scrollbar-none::-webkit-scrollbar{ display:none; }
      .kd-scrollbar-none{ -ms-overflow-style:none; scrollbar-width:none; }
      @media (prefers-reduced-motion: reduce) {
        .kd-fade, .kd-reveal { animation:none !important; transition:none !important; opacity:1 !important; transform:none !important; }
      }
    `}</style>
  );
}

/* -------------------------- decorative kolam divider ---------------------- */

function KolamDivider({ tone = "var(--maroon)" }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, margin: "8px 0 0" }} aria-hidden="true">
      <span style={{ width: 40, height: 1, background: "var(--line)" }} />
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
        <circle cx="13" cy="13" r="2.4" fill={tone} />
        <path d="M13 2C13 7 18 8 13 13C8 18 13 24 13 24" stroke={tone} strokeWidth="1" opacity="0.55" />
        <path d="M2 13C7 13 8 8 13 13C18 18 24 13 24 13" stroke={tone} strokeWidth="1" opacity="0.55" />
      </svg>
      <span style={{ width: 40, height: 1, background: "var(--line)" }} />
    </div>
  );
}

/* ------------------------------ reveal on scroll --------------------------- */

function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setInView(true); obs.disconnect(); } },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} className={`kd-reveal ${inView ? "kd-in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/* ------------------------------ placeholder plate -------------------------- */
/* Stands in for a real photo. Clearly labelled so nobody mistakes it for
   an actual finished Kaaviyaa Decoraturs job. */

function PlacePlate({ category = "Wedding", label, tall = false, className = "", compact = false }) {
  const tone = CATEGORY_TONE[category] || CATEGORY_TONE.Wedding;
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: tall ? "3 / 4" : "4 / 3",
        borderRadius: 14,
        overflow: "hidden",
        background: `linear-gradient(155deg, ${tone.a}22, ${tone.b}33)`,
        border: "1px solid var(--line)",
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 200 160" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, opacity: 0.5 }}>
        <defs>
          <pattern id={`kd-p-${category}`} width="40" height="40" patternUnits="userSpaceOnUse">
            <circle cx="20" cy="20" r="1.2" fill={tone.a} opacity="0.5" />
            <path d="M0 20 Q10 10 20 20 T40 20" stroke={tone.a} strokeWidth="0.6" fill="none" opacity="0.35" />
          </pattern>
        </defs>
        <rect width="200" height="160" fill={`url(#kd-p-${category})`} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 42, height: 42, borderRadius: "50%", background: "#fff8", display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${tone.a}55` }}>
          <ImageIcon size={18} color={tone.a} strokeWidth={1.6} />
        </div>
      </div>
      {!compact && (
        <div style={{
          position: "absolute", left: 0, right: 0, bottom: 0, padding: "16px 12px 10px",
          background: "linear-gradient(0deg, rgba(0,0,0,.42), transparent)",
        }}>
          <div style={{ color: "#fff", fontSize: 12.5, fontWeight: 600, letterSpacing: 0.2 }}>{label}</div>
          <div style={{ color: "#fff", fontSize: 10.5, opacity: 0.85, marginTop: 2 }}>Photo placeholder · client images pending</div>
        </div>
      )}
    </div>
  );
}

/* --------------------------------- navbar ---------------------------------- */

function Navbar({ onNav, onQuote, onAdmin }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header
      style={{
        position: "sticky", top: 0, zIndex: 50,
        background: scrolled ? "rgba(251,246,239,0.92)" : "rgba(251,246,239,0.7)",
        backdropFilter: "blur(8px)",
        borderBottom: `1px solid ${scrolled ? "var(--line)" : "transparent"}`,
        transition: "all .25s ease",
      }}
    >
      <div style={{ maxWidth: 1180, margin: "0 auto", padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <button onClick={() => onNav("home")} className="kd-serif" style={{ background: "none", border: "none", cursor: "pointer", fontSize: 21, fontWeight: 600, color: "var(--maroon-dark)", letterSpacing: 0.3 }}>
          Kaaviyaa <span style={{ color: "var(--gold)" }}>Decoraturs</span>
        </button>

        <nav style={{ display: "none", gap: 30 }} className="kd-nav-desktop">
          {NAV.map((n) => (
            <button key={n.id} onClick={() => onNav(n.id)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 14.5, color: "var(--ink-soft)", fontWeight: 500 }}>
              {n.label}
            </button>
          ))}
        </nav>

        <div style={{ display: "none", alignItems: "center", gap: 14 }} className="kd-nav-desktop-cta">
          <button onClick={onAdmin} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, color: "var(--ink-soft)" }}>Admin</button>
          <button onClick={onQuote} style={{
            background: "var(--maroon)", color: "#fff", border: "none", padding: "10px 20px",
            borderRadius: 999, fontSize: 13.5, fontWeight: 600, cursor: "pointer",
          }}>Get a Quote</button>
        </div>

        <button onClick={() => setOpen((o) => !o)} className="kd-nav-toggle" style={{ background: "none", border: "none", cursor: "pointer" }}>
          {open ? <X size={22} color="var(--ink)" /> : <Menu size={22} color="var(--ink)" />}
        </button>
      </div>

      {open && (
        <div style={{ borderTop: "1px solid var(--line)", background: "var(--ivory)", padding: "10px 20px 18px" }}>
          {NAV.map((n) => (
            <button key={n.id} onClick={() => { onNav(n.id); setOpen(false); }} style={{ display: "block", width: "100%", textAlign: "left", padding: "10px 0", background: "none", border: "none", fontSize: 15, color: "var(--ink)" }}>
              {n.label}
            </button>
          ))}
          <button onClick={() => { onAdmin(); setOpen(false); }} style={{ display: "block", width: "100%", textAlign: "left", padding: "10px 0", background: "none", border: "none", fontSize: 14, color: "var(--ink-soft)" }}>
            Admin
          </button>
          <button onClick={() => { onQuote(); setOpen(false); }} style={{ marginTop: 8, width: "100%", background: "var(--maroon)", color: "#fff", border: "none", padding: "12px", borderRadius: 10, fontWeight: 600 }}>
            Get a Quote
          </button>
        </div>
      )}

      <style>{`
        @media (min-width: 860px) {
          .kd-nav-toggle { display: none !important; }
          .kd-nav-desktop { display: flex !important; }
          .kd-nav-desktop-cta { display: flex !important; }
        }
      `}</style>
    </header>
  );
}

/* ---------------------------------- hero ----------------------------------- */

function Hero({ onNav, onQuote }) {
  const [i, setI] = useState(0);
  const shots = ["Wedding", "Reception", "Engagement"];
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % shots.length), 4500);
    return () => clearInterval(t);
  }, []);
  return (
    <section id="home" style={{ position: "relative", padding: "0 20px" }}>
      <div style={{ maxWidth: 1180, margin: "0 auto", paddingTop: 56, display: "grid", gridTemplateColumns: "1fr", gap: 36 }} className="kd-hero-grid">
        <div className="kd-fade" style={{ maxWidth: 620 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.5, color: "var(--maroon)", background: "#7C2F3512", padding: "6px 12px", borderRadius: 999, fontWeight: 600 }}>
            <MapPin size={13} /> Dindigul, Tamil Nadu
          </div>
          <h1 className="kd-serif" style={{ fontSize: "clamp(38px, 5.5vw, 58px)", lineHeight: 1.05, margin: "18px 0 6px", color: "var(--maroon-dark)", fontWeight: 600 }}>
            KAAVIYAA DECORATURS
          </h1>
          <p className="kd-serif" style={{ fontSize: "clamp(19px, 2.4vw, 24px)", fontStyle: "italic", color: "var(--ink)", margin: "0 0 16px" }}>
            Creating Beautiful Moments, Beautifully Decorated.
          </p>
          <p style={{ fontSize: 15.5, color: "var(--ink-soft)", lineHeight: 1.7, maxWidth: 520 }}>
            Elegant event decorations for weddings, receptions, engagements, birthdays,
            corporate events and special occasions in Dindigul.
          </p>
          <div style={{ display: "flex", gap: 14, marginTop: 28, flexWrap: "wrap" }}>
            <button onClick={() => onNav("gallery")} style={{ background: "var(--maroon)", color: "#fff", border: "none", padding: "14px 26px", borderRadius: 999, fontWeight: 600, fontSize: 14.5, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
              View Our Decorations <ArrowRight size={16} />
            </button>
            <button onClick={onQuote} style={{ background: "transparent", color: "var(--maroon-dark)", border: "1.5px solid var(--maroon-dark)", padding: "14px 26px", borderRadius: 999, fontWeight: 600, fontSize: 14.5, cursor: "pointer" }}>
              Get a Quote
            </button>
          </div>
        </div>

        <div style={{ position: "relative" }}>
          <div style={{ position: "relative", borderRadius: 22, overflow: "hidden", boxShadow: "0 30px 60px -30px rgba(94,32,39,0.35)" }}>
            <PlacePlate category={shots[i]} label={`${shots[i]} Decoration`} tall className="kd-fade" />
          </div>
          <div style={{ position: "absolute", bottom: -18, left: -18, width: "48%", display: "none" }} className="kd-hero-mini">
            <PlacePlate category={shots[(i + 1) % shots.length]} label="More decor" compact />
          </div>
          <div style={{ position: "absolute", bottom: 14, right: 14, display: "flex", gap: 6 }}>
            {shots.map((_, idx) => (
              <span key={idx} style={{ width: idx === i ? 18 : 6, height: 6, borderRadius: 999, background: idx === i ? "#fff" : "#ffffff88", transition: "all .3s" }} />
            ))}
          </div>
        </div>
      </div>
      <style>{`
        @media (min-width: 900px) {
          .kd-hero-grid { grid-template-columns: 1.05fr 0.95fr !important; align-items: center; }
          .kd-hero-mini { display: block !important; }
        }
      `}</style>
    </section>
  );
}

/* ---------------------------------- about ----------------------------------- */

function About() {
  const points = ["Creative decoration", "Elegant designs", "Custom themes", "Attention to detail", "Event-specific decoration"];
  return (
    <section id="about" style={{ padding: "96px 20px 40px" }}>
      <div style={{ maxWidth: 1180, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr", gap: 48 }} className="kd-about-grid">
        <Reveal>
          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 14 }}>
            <PlacePlate category="Wedding" label="Signature setup" tall />
            <div style={{ display: "grid", gridTemplateRows: "1fr 1fr", gap: 14 }}>
              <PlacePlate category="Reception" label="Reception detail" compact />
              <PlacePlate category="Engagement" label="Engagement detail" compact />
            </div>
          </div>
        </Reveal>
        <Reveal delay={100}>
          <span style={{ fontSize: 12.5, letterSpacing: 2, color: "var(--gold)", fontWeight: 700, textTransform: "uppercase" }}>About Us</span>
          <h2 className="kd-serif" style={{ fontSize: "clamp(28px, 3.4vw, 38px)", color: "var(--maroon-dark)", margin: "10px 0 16px", fontWeight: 600 }}>
            We Decorate Your Moments With Style
          </h2>
          <p style={{ color: "var(--ink-soft)", fontSize: 15.5, lineHeight: 1.75, marginBottom: 24 }}>
            Kaaviyaa Decoraturs is an event decoration service based in Dindigul, creating
            beautiful and memorable setups for weddings, receptions, engagements, birthdays,
            corporate events and special occasions.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            {points.map((p) => (
              <div key={p} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--maroon)" }} />
                <span style={{ fontSize: 14, color: "var(--ink)" }}>{p}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
      <style>{`@media (min-width: 900px){ .kd-about-grid{ grid-template-columns: 1fr 1fr !important; align-items:center; } }`}</style>
    </section>
  );
}

/* --------------------------------- services --------------------------------- */

const SERVICES = [
  { title: "Wedding Decoration", category: "Wedding", desc: "Elegant wedding stage and venue decorations." },
  { title: "Reception Decoration", category: "Reception", desc: "Stylish reception stages and complete venue decoration." },
  { title: "Engagement Decoration", category: "Engagement", desc: "Beautiful and personalized engagement setups." },
  { title: "Birthday Decoration", category: "Birthday", desc: "Creative birthday themes and decoration setups." },
  { title: "Baby Shower Decoration", category: "Baby Shower", desc: "Elegant and colourful baby shower decoration." },
  { title: "Corporate Events", category: "Corporate", desc: "Professional stage and event decoration for corporate functions." },
];

function Services({ onViewCategory }) {
  return (
    <section id="services" style={{ padding: "80px 20px 40px", background: "var(--ivory-deep)" }}>
      <div style={{ maxWidth: 1180, margin: "0 auto" }}>
        <Reveal>
          <div style={{ textAlign: "center", marginBottom: 44 }}>
            <span style={{ fontSize: 12.5, letterSpacing: 2, color: "var(--gold)", fontWeight: 700, textTransform: "uppercase" }}>What We Do</span>
            <h2 className="kd-serif" style={{ fontSize: "clamp(28px, 3.4vw, 38px)", color: "var(--maroon-dark)", margin: "10px 0 0", fontWeight: 600 }}>
              Our Decoration Services
            </h2>
            <KolamDivider />
          </div>
        </Reveal>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 24 }}>
          {SERVICES.map((s, idx) => (
            <Reveal key={s.title} delay={idx * 60}>
              <div style={{ background: "#fff", borderRadius: 16, overflow: "hidden", border: "1px solid var(--line)", boxShadow: "0 10px 30px -22px rgba(42,33,24,0.25)" }}>
                <PlacePlate category={s.category} label={s.title} compact />
                <div style={{ padding: "18px 20px 22px" }}>
                  <h3 className="kd-serif" style={{ fontSize: 20, fontWeight: 600, color: "var(--maroon-dark)", margin: "0 0 6px" }}>{s.title}</h3>
                  <p style={{ fontSize: 13.5, color: "var(--ink-soft)", lineHeight: 1.6, margin: "0 0 14px" }}>{s.desc}</p>
                  <button onClick={() => onViewCategory(s.category)} style={{ background: "none", border: "none", padding: 0, color: "var(--maroon)", fontWeight: 600, fontSize: 13.5, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
                    View More <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ featured slider ------------------------------ */

function FeaturedSlider({ images }) {
  const feat = images.slice(0, 8);
  const [idx, setIdx] = useState(0);
  const per = 1;
  const trackRef = useRef(null);
  const go = (dir) => setIdx((v) => Math.max(0, Math.min(feat.length - 1, v + dir)));

  const touch = useRef({ x: 0 });
  const onTouchStart = (e) => (touch.current.x = e.touches[0].clientX);
  const onTouchEnd = (e) => {
    const dx = e.changedTouches[0].clientX - touch.current.x;
    if (dx > 40) go(-1);
    else if (dx < -40) go(1);
  };

  if (feat.length === 0) return null;

  return (
    <section style={{ padding: "80px 20px 40px" }}>
      <div style={{ maxWidth: 1180, margin: "0 auto" }}>
        <Reveal>
          <div style={{ textAlign: "center", marginBottom: 36 }}>
            <span style={{ fontSize: 12.5, letterSpacing: 2, color: "var(--gold)", fontWeight: 700, textTransform: "uppercase" }}>Portfolio Highlights</span>
            <h2 className="kd-serif" style={{ fontSize: "clamp(28px, 3.4vw, 38px)", color: "var(--maroon-dark)", margin: "10px 0 0", fontWeight: 600 }}>
              Our Featured Decorations
            </h2>
            <KolamDivider />
          </div>
        </Reveal>

        <div style={{ position: "relative" }} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <div style={{ overflow: "hidden", borderRadius: 20 }}>
            <div
              ref={trackRef}
              style={{ display: "flex", transform: `translateX(-${idx * 100}%)`, transition: "transform .5s cubic-bezier(.4,0,.2,1)" }}
            >
              {feat.map((img) => (
                <div key={img.id} style={{ minWidth: "100%" }}>
                  <div style={{ maxWidth: 760, margin: "0 auto" }}>
                    <PlacePlate category={img.category} label={img.title} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button aria-label="Previous" onClick={() => go(-1)} disabled={idx === 0} style={navBtnStyle("left")}>
            <ChevronLeft size={18} />
          </button>
          <button aria-label="Next" onClick={() => go(1)} disabled={idx === feat.length - 1} style={navBtnStyle("right")}>
            <ChevronRight size={18} />
          </button>
        </div>

        <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 20 }}>
          {feat.map((_, i) => (
            <button key={i} onClick={() => setIdx(i)} aria-label={`Slide ${i + 1}`} style={{
              width: i === idx ? 20 : 7, height: 7, borderRadius: 999, border: "none",
              background: i === idx ? "var(--maroon)" : "var(--line)", cursor: "pointer", transition: "all .3s",
            }} />
          ))}
        </div>
      </div>
    </section>
  );
}

function navBtnStyle(side) {
  return {
    position: "absolute", top: "50%", [side]: 10, transform: "translateY(-50%)",
    width: 40, height: 40, borderRadius: "50%", border: "1px solid var(--line)",
    background: "#fffdf9", display: "flex", alignItems: "center", justifyContent: "center",
    cursor: "pointer", color: "var(--maroon-dark)", boxShadow: "0 8px 20px -10px rgba(0,0,0,.25)",
  };
}

/* ---------------------------------- gallery ---------------------------------- */

function Gallery({ images, activeCategory, setActiveCategory, onOpenLightbox }) {
  const cats = ["All", ...CATEGORIES];
  const filtered = activeCategory === "All" ? images : images.filter((i) => i.category === activeCategory);

  return (
    <section id="gallery" style={{ padding: "80px 20px 40px", background: "var(--ivory-deep)" }}>
      <div style={{ maxWidth: 1180, margin: "0 auto" }}>
        <Reveal>
          <div style={{ textAlign: "center", marginBottom: 30 }}>
            <span style={{ fontSize: 12.5, letterSpacing: 2, color: "var(--gold)", fontWeight: 700, textTransform: "uppercase" }}>Portfolio</span>
            <h2 className="kd-serif" style={{ fontSize: "clamp(28px, 3.4vw, 38px)", color: "var(--maroon-dark)", margin: "10px 0 0", fontWeight: 600 }}>
              Our Decoration Gallery
            </h2>
            <KolamDivider />
          </div>
        </Reveal>

        <div className="kd-scrollbar-none" style={{ display: "flex", gap: 10, overflowX: "auto", justifyContent: "center", flexWrap: "wrap", marginBottom: 32 }}>
          {cats.map((c) => (
            <button key={c} onClick={() => setActiveCategory(c)} style={{
              padding: "9px 18px", borderRadius: 999, fontSize: 13.5, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap",
              border: `1px solid ${activeCategory === c ? "var(--maroon)" : "var(--line)"}`,
              background: activeCategory === c ? "var(--maroon)" : "transparent",
              color: activeCategory === c ? "#fff" : "var(--ink-soft)",
              transition: "all .2s",
            }}>{c}</button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0", color: "var(--ink-soft)" }}>
            No decorations added under this category yet.
          </div>
        ) : (
          <div style={{ columnCount: 2, columnGap: 14 }} className="kd-gallery-grid">
            {filtered.map((img) => (
              <div key={img.id} style={{ breakInside: "avoid", marginBottom: 14, position: "relative", cursor: "pointer" }}
                onClick={() => onOpenLightbox(filtered, filtered.findIndex((f) => f.id === img.id))}
                className="kd-gallery-item"
              >
                {img.src ? (
                  <div style={{ position: "relative", borderRadius: 14, overflow: "hidden" }}>
                    <img src={img.src} alt={img.title} loading="lazy" style={{ width: "100%", display: "block", borderRadius: 14, transition: "transform .4s ease" }} className="kd-gallery-img" />
                    <div className="kd-gallery-overlay" style={{
                      position: "absolute", inset: 0, background: "linear-gradient(0deg, rgba(0,0,0,.5), transparent 55%)",
                      opacity: 0, transition: "opacity .3s", display: "flex", alignItems: "flex-end", padding: 14,
                    }}>
                      <div style={{ color: "#fff" }}>
                        <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 1, opacity: 0.85 }}>{img.category}</div>
                        <div style={{ fontSize: 14, fontWeight: 600 }}>{img.title}</div>
                      </div>
                      <Eye size={18} color="#fff" style={{ marginLeft: "auto" }} />
                    </div>
                  </div>
                ) : (
                  <PlacePlate category={img.category} label={img.title} tall={img.tall} />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      <style>{`
        .kd-gallery-item:hover .kd-gallery-img { transform: scale(1.04); }
        .kd-gallery-item:hover .kd-gallery-overlay { opacity: 1 !important; }
        @media (min-width: 640px){ .kd-gallery-grid{ column-count: 3 !important; } }
        @media (min-width: 1000px){ .kd-gallery-grid{ column-count: 4 !important; } }
      `}</style>
    </section>
  );
}

/* ---------------------------------- lightbox ---------------------------------- */

function Lightbox({ state, onClose, onNav }) {
  if (!state) return null;
  const { list, index } = state;
  const img = list[index];

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onNav(-1);
      if (e.key === "ArrowRight") onNav(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onNav]);

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 200, background: "rgba(20,14,10,0.92)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
    }} onClick={onClose}>
      <button onClick={onClose} style={{ position: "absolute", top: 20, right: 20, background: "none", border: "none", color: "#fff", cursor: "pointer" }}>
        <X size={28} />
      </button>
      <div style={{ position: "absolute", top: 20, left: 20, color: "#fff", fontSize: 13, opacity: 0.8 }}>
        {index + 1} / {list.length}
      </div>

      <button onClick={(e) => { e.stopPropagation(); onNav(-1); }} disabled={index === 0} style={{ ...lbArrow, left: 12 }}>
        <ChevronLeft size={22} />
      </button>

      <div onClick={(e) => e.stopPropagation()} style={{ maxWidth: 780, width: "100%" }}>
        {img.src ? (
          <img src={img.src} alt={img.title} style={{ width: "100%", maxHeight: "75vh", objectFit: "contain", borderRadius: 12, display: "block", margin: "0 auto" }} />
        ) : (
          <PlacePlate category={img.category} label={img.title} tall={img.tall} />
        )}
        <div style={{ textAlign: "center", color: "#fff", marginTop: 16 }}>
          <div className="kd-serif" style={{ fontSize: 19, fontWeight: 600 }}>{img.title}</div>
          <div style={{ fontSize: 12.5, opacity: 0.7, marginTop: 4, textTransform: "uppercase", letterSpacing: 1 }}>{img.category}</div>
        </div>
      </div>

      <button onClick={(e) => { e.stopPropagation(); onNav(1); }} disabled={index === list.length - 1} style={{ ...lbArrow, right: 12 }}>
        <ChevronRight size={22} />
      </button>
    </div>
  );
}

const lbArrow = {
  position: "absolute", top: "50%", transform: "translateY(-50%)",
  width: 46, height: 46, borderRadius: "50%", border: "1px solid rgba(255,255,255,.25)",
  background: "rgba(255,255,255,.08)", color: "#fff", display: "flex", alignItems: "center",
  justifyContent: "center", cursor: "pointer",
};

/* ---------------------------------- events ---------------------------------- */

function EventsSection() {
  const events = [
    { title: "Weddings", category: "Wedding", desc: "Full mandap, stage and venue styling for your big day." },
    { title: "Receptions", category: "Reception", desc: "Grand backdrops and lighting for a memorable evening." },
    { title: "Engagements", category: "Engagement", desc: "Intimate, personalised setups for the ring ceremony." },
    { title: "Birthdays", category: "Birthday", desc: "Themed decor that fits any age and celebration style." },
    { title: "Baby Showers", category: "Baby Shower", desc: "Soft, joyful setups to welcome the little one." },
    { title: "Corporate Events", category: "Corporate", desc: "Polished stage and venue decor for brand events." },
  ];
  return (
    <section id="events" style={{ padding: "80px 20px 40px" }}>
      <div style={{ maxWidth: 1180, margin: "0 auto" }}>
        <Reveal>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <span style={{ fontSize: 12.5, letterSpacing: 2, color: "var(--gold)", fontWeight: 700, textTransform: "uppercase" }}>Occasions</span>
            <h2 className="kd-serif" style={{ fontSize: "clamp(28px, 3.4vw, 38px)", color: "var(--maroon-dark)", margin: "10px 0 0", fontWeight: 600 }}>
              Events We Decorate
            </h2>
            <KolamDivider />
          </div>
        </Reveal>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px,1fr))", gap: 22 }}>
          {events.map((e, i) => (
            <Reveal key={e.title} delay={i * 50}>
              <div style={{ position: "relative", borderRadius: 18, overflow: "hidden" }}>
                <PlacePlate category={e.category} label={e.title} compact />
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(0deg, rgba(20,14,10,.78), rgba(20,14,10,.05) 60%)", display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 20 }}>
                  <h3 className="kd-serif" style={{ color: "#fff", fontSize: 21, fontWeight: 600, margin: "0 0 4px" }}>{e.title}</h3>
                  <p style={{ color: "#fff", fontSize: 12.5, opacity: 0.85, margin: 0 }}>{e.desc}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ why choose us -------------------------------- */

function WhyChooseUs() {
  const items = [
    { title: "Creative Designs", desc: "Beautiful decoration concepts tailored to your event." },
    { title: "Customized Themes", desc: "Decoration designed around your preferences and occasion." },
    { title: "Attention to Detail", desc: "Every element is planned with care." },
    { title: "Memorable Experiences", desc: "We focus on creating visually beautiful and memorable events." },
  ];
  return (
    <section style={{ padding: "80px 20px 40px", background: "var(--ivory-deep)" }}>
      <div style={{ maxWidth: 1180, margin: "0 auto" }}>
        <Reveal>
          <div style={{ textAlign: "center", marginBottom: 44 }}>
            <h2 className="kd-serif" style={{ fontSize: "clamp(28px, 3.4vw, 38px)", color: "var(--maroon-dark)", fontWeight: 600 }}>
              Why Choose Kaaviyaa Decoraturs?
            </h2>
            <KolamDivider />
          </div>
        </Reveal>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px,1fr))", gap: 30 }}>
          {items.map((it, i) => (
            <Reveal key={it.title} delay={i * 60}>
              <div style={{ textAlign: "center" }}>
                <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#fff", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                  <Sparkles size={22} color="var(--maroon)" strokeWidth={1.6} />
                </div>
                <h3 className="kd-serif" style={{ fontSize: 19, fontWeight: 600, color: "var(--maroon-dark)", margin: "0 0 8px" }}>{it.title}</h3>
                <p style={{ fontSize: 13.5, color: "var(--ink-soft)", lineHeight: 1.6 }}>{it.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ moments (no fake reviews) ---------------------- */

function Moments({ images }) {
  const pick = images.slice(-6);
  return (
    <section style={{ padding: "80px 20px 40px" }}>
      <div style={{ maxWidth: 1180, margin: "0 auto" }}>
        <Reveal>
          <div style={{ textAlign: "center", marginBottom: 36 }}>
            <span style={{ fontSize: 12.5, letterSpacing: 2, color: "var(--gold)", fontWeight: 700, textTransform: "uppercase" }}>Portfolio</span>
            <h2 className="kd-serif" style={{ fontSize: "clamp(28px, 3.4vw, 38px)", color: "var(--maroon-dark)", margin: "10px 0 0", fontWeight: 600 }}>
              Moments We've Decorated
            </h2>
            <KolamDivider />
          </div>
        </Reveal>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px,1fr))", gap: 14 }}>
          {pick.map((img) => <PlacePlate key={img.id} category={img.category} label={img.title} compact />)}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------- contact ------------------------------------ */

function ContactCTA({ onQuoteClick }) {
  return (
    <section style={{ padding: "80px 20px", background: "linear-gradient(135deg, var(--maroon-dark), var(--maroon))", textAlign: "center" }}>
      <Reveal>
        <h2 className="kd-serif" style={{ color: "#fff", fontSize: "clamp(26px,3.6vw,38px)", fontWeight: 600, margin: "0 0 8px" }}>
          Planning Your Next Event?
        </h2>
        <p style={{ color: "#fff", opacity: 0.85, fontSize: 15, marginBottom: 28 }}>Let's create a beautiful setup for your special day.</p>
        <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
          <button onClick={onQuoteClick} style={{ background: "#fff", color: "var(--maroon-dark)", border: "none", padding: "13px 24px", borderRadius: 999, fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
            Get a Quote
          </button>
          <a href={`tel:${PHONE_NUMBER}`} style={{ ...ghostBtn, textDecoration: "none" }}>
            <Phone size={15} /> Call Now
          </a>
          <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" style={{ ...ghostBtn, textDecoration: "none" }}>
            <MessageCircle size={15} /> WhatsApp Us
          </a>
        </div>
      </Reveal>
    </section>
  );
}

const ghostBtn = {
  display: "inline-flex", alignItems: "center", gap: 8, background: "transparent", color: "#fff",
  border: "1.5px solid rgba(255,255,255,.6)", padding: "13px 22px", borderRadius: 999, fontWeight: 600, fontSize: 14, cursor: "pointer",
};

function ContactForm({ id, onSubmit }) {
  const [form, setForm] = useState({ name: "", phone: "", eventType: "Wedding", date: "", venue: "", message: "" });
  const [sent, setSent] = useState(false);
  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.name || !form.phone) return;
    onSubmit(form);
    setSent(true);
    setForm({ name: "", phone: "", eventType: "Wedding", date: "", venue: "", message: "" });
    setTimeout(() => setSent(false), 4000);
  };

  return (
    <section id={id} style={{ padding: "80px 20px", background: "var(--ivory-deep)" }}>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <Reveal>
          <div style={{ textAlign: "center", marginBottom: 30 }}>
            <span style={{ fontSize: 12.5, letterSpacing: 2, color: "var(--gold)", fontWeight: 700, textTransform: "uppercase" }}>Get In Touch</span>
            <h2 className="kd-serif" style={{ fontSize: "clamp(26px,3.2vw,34px)", color: "var(--maroon-dark)", margin: "10px 0 0", fontWeight: 600 }}>
              Send an Enquiry
            </h2>
          </div>

          <form onSubmit={submit} style={{ background: "#fff", padding: 28, borderRadius: 18, border: "1px solid var(--line)", display: "grid", gap: 16 }}>
            <Field label="Name" required value={form.name} onChange={(v) => update("name", v)} icon={User} />
            <Field label="Phone" required value={form.phone} onChange={(v) => update("phone", v)} icon={Phone} type="tel" />
            <div>
              <label style={labelStyle}>Event Type</label>
              <select value={form.eventType} onChange={(e) => update("eventType", e.target.value)} style={inputStyle}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <Field label="Event Date" value={form.date} onChange={(v) => update("date", v)} icon={Calendar} type="date" />
            <Field label="Venue / Location" value={form.venue} onChange={(v) => update("venue", v)} icon={MapPinned} />
            <div>
              <label style={labelStyle}>Message</label>
              <textarea value={form.message} onChange={(e) => update("message", e.target.value)} rows={4} style={{ ...inputStyle, resize: "vertical" }} placeholder="Tell us about your event..." />
            </div>
            <button type="submit" style={{ background: "var(--maroon)", color: "#fff", border: "none", padding: "14px", borderRadius: 10, fontWeight: 700, fontSize: 14.5, cursor: "pointer" }}>
              Send Enquiry
            </button>
            {sent && <div style={{ color: "#2E7D32", fontSize: 13, textAlign: "center" }}>Thank you — your enquiry has been received.</div>}
          </form>
        </Reveal>
      </div>
    </section>
  );
}

const labelStyle = { display: "block", fontSize: 12.5, fontWeight: 600, color: "var(--ink-soft)", marginBottom: 6 };
const inputStyle = { width: "100%", padding: "11px 14px", borderRadius: 10, border: "1px solid var(--line)", fontSize: 14, fontFamily: "inherit", background: "var(--ivory)", color: "var(--ink)" };

function Field({ label, value, onChange, icon: Icon, type = "text", required = false }) {
  return (
    <div>
      <label style={labelStyle}>{label}{required && " *"}</label>
      <div style={{ position: "relative" }}>
        {Icon && <Icon size={15} style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "var(--ink-soft)" }} />}
        <input type={type} required={required} value={value} onChange={(e) => onChange(e.target.value)} style={{ ...inputStyle, paddingLeft: Icon ? 38 : 14 }} />
      </div>
    </div>
  );
}

/* ---------------------------------- footer ------------------------------------ */

function Footer({ onNav, onAdmin }) {
  return (
    <footer style={{ background: "var(--maroon-dark)", color: "#fff", padding: "56px 20px 24px" }}>
      <div style={{ maxWidth: 1180, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr", gap: 32 }} className="kd-footer-grid">
        <div>
          <div className="kd-serif" style={{ fontSize: 22, fontWeight: 600, marginBottom: 8 }}>Kaaviyaa Decoraturs</div>
          <p style={{ opacity: 0.75, fontSize: 13.5, maxWidth: 280, lineHeight: 1.6 }}>Creating Beautiful Moments, Beautifully Decorated.</p>
          <p style={{ opacity: 0.6, fontSize: 12.5, marginTop: 10, display: "flex", alignItems: "center", gap: 6 }}><MapPin size={13} /> Dindigul, Tamil Nadu, India</p>
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 14, opacity: 0.9 }}>Quick Links</div>
          <div style={{ display: "grid", gap: 8 }}>
            {NAV.map((n) => (
              <button key={n.id} onClick={() => onNav(n.id)} style={{ background: "none", border: "none", color: "#ffffffcc", fontSize: 13.5, textAlign: "left", cursor: "pointer", padding: 0 }}>{n.label}</button>
            ))}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 14, opacity: 0.9 }}>Connect</div>
          <div style={{ display: "flex", gap: 10 }}>
          
           
            <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" style={socialIcon}><MessageCircle size={16} /></a>
          </div>
          <p style={{ opacity: 0.5, fontSize: 11.5, marginTop: 10 }}>Social links pending — placeholders shown.</p>
        </div>
      </div>
      <div style={{ maxWidth: 1180, margin: "40px auto 0", paddingTop: 20, borderTop: "1px solid #ffffff22", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
        <span style={{ fontSize: 12, opacity: 0.55 }}>© {new Date().getFullYear()} Kaaviyaa Decoraturs. Built by YNIV Technologies Pvt. Ltd.</span>
        <button onClick={onAdmin} style={{ background: "none", border: "none", color: "#ffffff77", fontSize: 12, cursor: "pointer" }}>Admin Panel</button>
      </div>
      <style>{`@media (min-width: 760px){ .kd-footer-grid{ grid-template-columns: 1.4fr 1fr 1fr !important; } }`}</style>
    </footer>
  );
}

const socialIcon = { width: 36, height: 36, borderRadius: "50%", border: "1px solid #ffffff33", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", textDecoration: "none" };

/* ----------------------------- floating whatsapp ------------------------------- */

function WhatsAppFloat() {
  return (
    <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" style={{
      position: "fixed", bottom: 22, right: 22, zIndex: 60, width: 54, height: 54, borderRadius: "50%",
      background: "#25D366", display: "flex", alignItems: "center", justifyContent: "center",
      boxShadow: "0 12px 28px -10px rgba(0,0,0,.4)", textDecoration: "none",
    }} aria-label="Chat on WhatsApp">
      <MessageCircle size={26} color="#fff" fill="#fff" strokeWidth={0} />
    </a>
  );
}

/* =============================== ADMIN PANEL ================================== */

function AdminLogin({ onLogin, onBack }) {
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [err, setErr] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (u === ADMIN_USERNAME && p === ADMIN_PASSWORD) onLogin();
    else setErr("Incorrect username or password.");
  };

  return (
    <div className="kd-root" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <GlobalStyle />
      <div style={{ width: "100%", maxWidth: 380 }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: "var(--ink-soft)", fontSize: 13, marginBottom: 20, cursor: "pointer" }}>← Back to site</button>
        <div style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 18, padding: 32 }}>
          <div className="kd-serif" style={{ fontSize: 24, fontWeight: 600, color: "var(--maroon-dark)", textAlign: "center", marginBottom: 4 }}>Kaaviyaa Admin</div>
          <p style={{ textAlign: "center", fontSize: 12.5, color: "var(--ink-soft)", marginBottom: 24 }}>Sign in to manage gallery & enquiries</p>
          <form onSubmit={submit} style={{ display: "grid", gap: 14 }}>
            <div>
              <label style={labelStyle}>Username</label>
              <input value={u} onChange={(e) => setU(e.target.value)} style={inputStyle} autoFocus />
            </div>
            <div>
              <label style={labelStyle}>Password</label>
              <input type="password" value={p} onChange={(e) => setP(e.target.value)} style={inputStyle} />
            </div>
            {err && <div style={{ color: "#B23A3A", fontSize: 12.5 }}>{err}</div>}
            <button type="submit" style={{ background: "var(--maroon)", color: "#fff", border: "none", padding: 13, borderRadius: 10, fontWeight: 700, cursor: "pointer" }}>Log In</button>
          </form>
          <p style={{ fontSize: 11, color: "var(--ink-soft)", opacity: 0.75, textAlign: "center", marginTop: 18 }}>
            Demo credentials — username <b>admin</b>, password <b>kaaviyaa2026</b>. Change these in code before launch.
          </p>
        </div>
      </div>
    </div>
  );
}

function AdminShell({ page, onNav, onLogout, children }) {
  const items = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "gallery", label: "Manage Gallery", icon: Images },
    { id: "enquiries", label: "Enquiries", icon: Inbox },
  ];
  return (
    <div className="kd-root" style={{ minHeight: "100vh" }}>
      <GlobalStyle />
      <div style={{ display: "flex", minHeight: "100vh" }} className="kd-admin-shell">
        <aside style={{ width: 220, background: "var(--maroon-dark)", color: "#fff", padding: "24px 16px", display: "none" }} className="kd-admin-sidebar">
          <div className="kd-serif" style={{ fontSize: 19, fontWeight: 600, marginBottom: 30 }}>Kaaviyaa Admin</div>
          {items.map((it) => (
            <button key={it.id} onClick={() => onNav(it.id)} style={{
              display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "11px 12px", borderRadius: 10,
              background: page === it.id ? "#ffffff1c" : "transparent", border: "none", color: "#fff", fontSize: 13.5,
              cursor: "pointer", marginBottom: 4, textAlign: "left",
            }}>
              <it.icon size={16} /> {it.label}
            </button>
          ))}
          <button onClick={onLogout} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "11px 12px", borderRadius: 10, background: "transparent", border: "none", color: "#ffffffaa", fontSize: 13.5, cursor: "pointer", marginTop: 30 }}>
            <LogOut size={16} /> Logout
          </button>
        </aside>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", borderBottom: "1px solid var(--line)", background: "#fff" }} className="kd-admin-topbar">
            <div style={{ display: "flex", gap: 6 }} className="kd-admin-tabs">
              {items.map((it) => (
                <button key={it.id} onClick={() => onNav(it.id)} style={{
                  padding: "8px 12px", borderRadius: 8, border: "none", fontSize: 12.5, fontWeight: 600, cursor: "pointer",
                  background: page === it.id ? "var(--maroon)" : "transparent", color: page === it.id ? "#fff" : "var(--ink-soft)",
                }}>{it.label}</button>
              ))}
            </div>
            <button onClick={onLogout} style={{ background: "none", border: "1px solid var(--line)", borderRadius: 8, padding: "8px 12px", fontSize: 12.5, cursor: "pointer", color: "var(--ink-soft)", display: "flex", alignItems: "center", gap: 6 }}>
              <LogOut size={14} /> Logout
            </button>
          </div>
          <div style={{ padding: 24, maxWidth: 1100, margin: "0 auto" }}>{children}</div>
        </div>
      </div>
      <style>{`@media (min-width: 900px){ .kd-admin-sidebar{ display:block !important; } .kd-admin-tabs{ display:none !important; } }`}</style>
    </div>
  );
}

function AdminDashboard({ images, enquiries }) {
  const counts = CATEGORIES.reduce((acc, c) => ({ ...acc, [c]: images.filter((i) => i.category === c).length }), {});
  const cards = [
    { label: "Total Images", value: images.length },
    ...CATEGORIES.map((c) => ({ label: c, value: counts[c] })),
  ];
  return (
    <div>
      <h1 className="kd-serif" style={{ fontSize: 26, color: "var(--maroon-dark)", marginBottom: 4 }}>Dashboard</h1>
      <p style={{ color: "var(--ink-soft)", fontSize: 13.5, marginBottom: 24 }}>{enquiries.length} enquiries received in total.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px,1fr))", gap: 14 }}>
        {cards.map((c) => (
          <div key={c.label} style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 14, padding: "18px 16px" }}>
            <div style={{ fontSize: 26, fontWeight: 700, color: "var(--maroon)" }}>{c.value}</div>
            <div style={{ fontSize: 12.5, color: "var(--ink-soft)", marginTop: 4 }}>{c.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminGallery({ images, onAdd, onEdit, onDelete }) {
  const [modal, setModal] = useState(null); // { mode: 'add'|'edit', data }
  const [confirmDelete, setConfirmDelete] = useState(null);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 className="kd-serif" style={{ fontSize: 26, color: "var(--maroon-dark)", margin: 0 }}>Manage Gallery</h1>
          <p style={{ color: "var(--ink-soft)", fontSize: 13.5, margin: "4px 0 0" }}>{images.length} images · changes appear on the public gallery instantly</p>
        </div>
        <button onClick={() => setModal({ mode: "add" })} style={{ background: "var(--maroon)", color: "#fff", border: "none", padding: "11px 18px", borderRadius: 10, fontWeight: 600, fontSize: 13.5, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
          <Plus size={15} /> Add New Decoration
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px,1fr))", gap: 16 }}>
        {images.map((img) => (
          <div key={img.id} style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 14, overflow: "hidden" }}>
            {img.src ? (
              <img src={img.src} alt={img.title} style={{ width: "100%", height: 140, objectFit: "cover" }} />
            ) : (
              <PlacePlate category={img.category} label={img.title} compact />
            )}
            <div style={{ padding: 14 }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{img.title}</div>
              <div style={{ fontSize: 11.5, color: "var(--gold)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, margin: "3px 0 10px" }}>{img.category}</div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => setModal({ mode: "edit", data: img })} style={iconBtn}><Edit2 size={13} /> Edit</button>
                <button onClick={() => setConfirmDelete(img)} style={{ ...iconBtn, color: "#B23A3A", borderColor: "#B23A3A44" }}><Trash2 size={13} /> Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <ImageModal
          mode={modal.mode}
          initial={modal.data}
          onClose={() => setModal(null)}
          onSave={(data) => { modal.mode === "add" ? onAdd(data) : onEdit(modal.data.id, data); setModal(null); }}
        />
      )}

      {confirmDelete && (
        <ConfirmDialog
          title="Delete this image?"
          message={`"${confirmDelete.title}" will be permanently removed from the public gallery.`}
          onCancel={() => setConfirmDelete(null)}
          onConfirm={() => { onDelete(confirmDelete.id); setConfirmDelete(null); }}
        />
      )}
    </div>
  );
}

const iconBtn = { display: "flex", alignItems: "center", gap: 5, fontSize: 12, padding: "7px 10px", borderRadius: 8, border: "1px solid var(--line)", background: "transparent", cursor: "pointer", color: "var(--ink-soft)" };

function ImageModal({ mode, initial, onClose, onSave }) {
  const [title, setTitle] = useState(initial?.title || "");
  const [category, setCategory] = useState(initial?.category || CATEGORIES[0]);
  const [description, setDescription] = useState(initial?.description || "");
  const [preview, setPreview] = useState(initial?.src || null);

  const onFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const save = () => {
    if (!title) return;
    onSave({ title, category, description, src: preview, tall: initial?.tall || false });
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(20,14,10,.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 300, padding: 20 }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", borderRadius: 16, padding: 26, width: "100%", maxWidth: 420, maxHeight: "90vh", overflowY: "auto" }}>
        <h3 className="kd-serif" style={{ fontSize: 20, color: "var(--maroon-dark)", marginTop: 0 }}>{mode === "add" ? "Add Image" : "Edit Image"}</h3>

        <div style={{ marginBottom: 14 }}>
          <label style={labelStyle}>Image</label>
          <div style={{ border: "1.5px dashed var(--line)", borderRadius: 12, padding: 14, textAlign: "center" }}>
            {preview ? (
              <img src={preview} alt="preview" style={{ maxWidth: "100%", maxHeight: 160, borderRadius: 8, marginBottom: 10 }} />
            ) : (
              <div style={{ color: "var(--ink-soft)", fontSize: 12.5, marginBottom: 10 }}>No image selected — a category placeholder will be shown instead.</div>
            )}
            <input type="file" accept="image/*" onChange={onFile} style={{ fontSize: 12.5 }} />
          </div>
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={labelStyle}>Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} style={inputStyle} placeholder="e.g. Rosewood Mandap" />
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={labelStyle}>Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={labelStyle}>Description (optional)</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} style={{ ...inputStyle, resize: "vertical" }} />
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{ flex: 1, padding: 12, borderRadius: 10, border: "1px solid var(--line)", background: "transparent", cursor: "pointer", fontWeight: 600, fontSize: 13.5 }}>Cancel</button>
          <button onClick={save} style={{ flex: 1, padding: 12, borderRadius: 10, border: "none", background: "var(--maroon)", color: "#fff", cursor: "pointer", fontWeight: 700, fontSize: 13.5 }}>Save</button>
        </div>
      </div>
    </div>
  );
}

function ConfirmDialog({ title, message, onCancel, onConfirm }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(20,14,10,.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 300, padding: 20 }} onClick={onCancel}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", borderRadius: 16, padding: 26, width: "100%", maxWidth: 360 }}>
        <h3 style={{ fontSize: 17, marginTop: 0, color: "var(--ink)" }}>{title}</h3>
        <p style={{ fontSize: 13.5, color: "var(--ink-soft)", lineHeight: 1.5 }}>{message}</p>
        <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
          <button onClick={onCancel} style={{ flex: 1, padding: 11, borderRadius: 10, border: "1px solid var(--line)", background: "transparent", cursor: "pointer", fontWeight: 600, fontSize: 13.5 }}>Cancel</button>
          <button onClick={onConfirm} style={{ flex: 1, padding: 11, borderRadius: 10, border: "none", background: "#B23A3A", color: "#fff", cursor: "pointer", fontWeight: 700, fontSize: 13.5 }}>Delete</button>
        </div>
      </div>
    </div>
  );
}

function AdminEnquiries({ enquiries, onMarkContacted, onDelete }) {
  if (enquiries.length === 0) {
    return (
      <div>
        <h1 className="kd-serif" style={{ fontSize: 26, color: "var(--maroon-dark)" }}>Enquiries</h1>
        <p style={{ color: "var(--ink-soft)", fontSize: 14 }}>No enquiries submitted yet. New enquiries from the contact form will appear here.</p>
      </div>
    );
  }
  return (
    <div>
      <h1 className="kd-serif" style={{ fontSize: 26, color: "var(--maroon-dark)", marginBottom: 20 }}>Enquiries ({enquiries.length})</h1>
      <div style={{ display: "grid", gap: 14 }}>
        {enquiries.slice().reverse().map((e) => (
          <div key={e.id} style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 14, padding: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{e.name} {e.contacted && <span style={{ fontSize: 10.5, color: "#2E7D32", background: "#2E7D3218", padding: "2px 8px", borderRadius: 999, marginLeft: 8 }}>Contacted</span>}</div>
                <div style={{ fontSize: 12.5, color: "var(--ink-soft)", marginTop: 2 }}>{e.phone} · {e.eventType}{e.date ? ` · ${e.date}` : ""}{e.venue ? ` · ${e.venue}` : ""}</div>
                {e.message && <div style={{ fontSize: 13, color: "var(--ink)", marginTop: 8 }}>{e.message}</div>}
                <div style={{ fontSize: 11, color: "var(--ink-soft)", opacity: 0.7, marginTop: 8 }}>Received {new Date(e.receivedAt).toLocaleString()}</div>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                {!e.contacted && <button onClick={() => onMarkContacted(e.id)} style={iconBtn}><Check size={13} /> Mark Contacted</button>}
                <button onClick={() => onDelete(e.id)} style={{ ...iconBtn, color: "#B23A3A", borderColor: "#B23A3A44" }}><Trash2 size={13} /> Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================================== APP ====================================== */

export default function App() {
  const [route, setRoute] = useState("site"); // site | admin-login | admin
  const [adminPage, setAdminPage] = useState("dashboard");
  const [loggedIn, setLoggedIn] = useState(false);

  const [images, setImages] = useState(SEED_GALLERY);
  const [enquiries, setEnquiries] = useState([]);
  const [loaded, setLoaded] = useState(false);

  const [activeCategory, setActiveCategory] = useState("All");
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    (async () => {
      const imgs = await store.get("kd-gallery-images", SEED_GALLERY);
      const enq = await store.get("kd-enquiries", []);
      setImages(imgs);
      setEnquiries(enq);
      setLoaded(true);
    })();
  }, []);

  useEffect(() => { if (loaded) store.set("kd-gallery-images", images); }, [images, loaded]);
  useEffect(() => { if (loaded) store.set("kd-enquiries", enquiries); }, [enquiries, loaded]);

  const scrollTo = useCallback((id) => {
    if (route !== "site") { setRoute("site"); setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 60); return; }
    if (id === "home") window.scrollTo({ top: 0, behavior: "smooth" });
    else document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }, [route]);

  const viewCategory = (cat) => { setActiveCategory(cat); scrollTo("gallery"); };

  const addImage = (data) => setImages((prev) => [...prev, { id: `img-${Date.now()}`, ...data }]);
  const editImage = (id, data) => setImages((prev) => prev.map((i) => (i.id === id ? { ...i, ...data } : i)));
  const deleteImage = (id) => setImages((prev) => prev.filter((i) => i.id !== id));

  const submitEnquiry = (form) => {
    setEnquiries((prev) => [...prev, { id: `enq-${Date.now()}`, ...form, contacted: false, receivedAt: new Date().toISOString() }]);
  };
  const markContacted = (id) => setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, contacted: true } : e)));
  const deleteEnquiry = (id) => setEnquiries((prev) => prev.filter((e) => e.id !== id));

  const openLightbox = (list, index) => setLightbox({ list, index });
  const navLightbox = (dir) => setLightbox((s) => s && { ...s, index: Math.max(0, Math.min(s.list.length - 1, s.index + dir)) });

  if (route === "admin-login") {
    return <AdminLogin onLogin={() => { setLoggedIn(true); setRoute("admin"); setAdminPage("dashboard"); }} onBack={() => setRoute("site")} />;
  }

  if (route === "admin") {
    if (!loggedIn) { setRoute("admin-login"); return null; }
    return (
      <AdminShell page={adminPage} onNav={setAdminPage} onLogout={() => { setLoggedIn(false); setRoute("site"); }}>
        {adminPage === "dashboard" && <AdminDashboard images={images} enquiries={enquiries} />}
        {adminPage === "gallery" && <AdminGallery images={images} onAdd={addImage} onEdit={editImage} onDelete={deleteImage} />}
        {adminPage === "enquiries" && <AdminEnquiries enquiries={enquiries} onMarkContacted={markContacted} onDelete={deleteEnquiry} />}
      </AdminShell>
    );
  }

  return (
    <div className="kd-root">
      <GlobalStyle />
      <Navbar onNav={scrollTo} onQuote={() => scrollTo("contact")} onAdmin={() => setRoute(loggedIn ? "admin" : "admin-login")} />
      <Hero onNav={scrollTo} onQuote={() => scrollTo("contact")} />
      <About />
      <Services onViewCategory={viewCategory} />
      <FeaturedSlider images={images} />
      <Gallery images={images} activeCategory={activeCategory} setActiveCategory={setActiveCategory} onOpenLightbox={openLightbox} />
      <EventsSection />
      <WhyChooseUs />
      <Moments images={images} />
      <ContactCTA onQuoteClick={() => scrollTo("contact")} />
      <ContactForm id="contact" onSubmit={submitEnquiry} />
      <Footer onNav={scrollTo} onAdmin={() => setRoute(loggedIn ? "admin" : "admin-login")} />
      <WhatsAppFloat />
      <Lightbox state={lightbox} onClose={() => setLightbox(null)} onNav={navLightbox} />
    </div>
  );
}

