"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import {
  Sparkles,
  ArrowRight,
  Zap,
  CheckCircle2,
  XCircle,
  Star,
  Wand2,
  Shield,
  Cpu,
  Globe,
  Crown,
  Check,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

/* ─── Animated orb background ─── */
function OrbBackground() {
  return (
    <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
      <div
        className="orb anim-orb"
        style={{
          width: 700,
          height: 700,
          top: "-15%",
          left: "-8%",
          background: "radial-gradient(circle, rgba(0,255,178,0.13) 0%, transparent 70%)",
          animationDuration: "18s",
        }}
      />
      <div
        className="orb anim-orb"
        style={{
          width: 500,
          height: 500,
          top: "25%",
          right: "-10%",
          background: "radial-gradient(circle, rgba(220,31,255,0.08) 0%, transparent 70%)",
          animationDuration: "22s",
          animationDelay: "-7s",
        }}
      />
      <div
        className="orb anim-orb"
        style={{
          width: 450,
          height: 450,
          bottom: "8%",
          left: "28%",
          background: "radial-gradient(circle, rgba(0,202,141,0.07) 0%, transparent 70%)",
          animationDuration: "15s",
          animationDelay: "-12s",
        }}
      />
      {[...Array(28)].map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: i % 3 === 0 ? 2 : 1.5,
            height: i % 3 === 0 ? 2 : 1.5,
            borderRadius: "50%",
            background: i % 4 === 0 ? "var(--mint)" : "white",
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            animation: `twinkle ${2 + Math.random() * 4}s ease-in-out infinite`,
            animationDelay: `${Math.random() * 5}s`,
            opacity: 0.15 + Math.random() * 0.4,
          }}
        />
      ))}
    </div>
  );
}

/* ─── Mobile hook ─── */
function useIsMobile() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const check = () => setMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);
  return mobile;
}

/* ─── Section observer hook ─── */
function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setInView(true); obs.disconnect(); }
    }, { threshold });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

/* ─── Hero ─── */
function HeroSection() {
  const mobile = useIsMobile();
  return (
    <section
      id="about"
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: mobile ? "100px 20px 60px" : "120px 24px 80px",
        position: "relative",
        zIndex: 1,
      }}
    >
      <div className="section-pill anim-blur-in" style={{ animationDelay: "0.1s", marginBottom: 36 }}>
        <Sparkles size={13} />
        Tvorba promptů poháněná AI
      </div>

      <h1
        className="anim-blur-in"
        style={{
          fontSize: "clamp(44px, 7vw, 88px)",
          fontWeight: 900,
          lineHeight: 1.02,
          letterSpacing: "-0.03em",
          maxWidth: 900,
          marginBottom: 16,
          animationDelay: "0.2s",
        }}
      >
        <span style={{ color: "var(--text)" }}>Tvoř dokonalé</span>
        <br />
        <span className="gradient-animated">prompty.</span>
      </h1>

      <h2
        className="anim-blur-in"
        style={{
          fontSize: "clamp(20px, 3vw, 36px)",
          fontWeight: 600,
          color: "var(--text-muted)",
          letterSpacing: "-0.02em",
          marginBottom: 28,
          animationDelay: "0.32s",
        }}
      >
        Získej mimořádné výsledky.
      </h2>

      <p
        className="anim-blur-in"
        style={{
          fontSize: "17px",
          color: "var(--text-muted)",
          maxWidth: 520,
          lineHeight: 1.7,
          marginBottom: 8,
          animationDelay: "0.42s",
        }}
      >
        Tvoř prompty, kterým AI skutečně rozumí.
      </p>
      <p
        className="anim-blur-in"
        style={{
          fontSize: "15px",
          color: "var(--text-dim)",
          maxWidth: 500,
          lineHeight: 1.7,
          marginBottom: 52,
          animationDelay: "0.5s",
        }}
      >
        Proměň svůj nápad ve strukturované mistrovské dílo — optimalizováno pro
        Claude, ChatGPT, Gemini nebo jakékoliv AI.
      </p>

      <div
        className="anim-blur-in cta-group"
        style={{
          display: "flex",
          gap: 12,
          flexWrap: "wrap",
          justifyContent: "center",
          marginBottom: 56,
          animationDelay: "0.6s",
          width: mobile ? "100%" : "auto",
          maxWidth: mobile ? 360 : "none",
        }}
      >
        <Link href="/build" className="btn-primary" style={{ fontSize: "16px", padding: "15px 32px" }}>
          Tvořit prompt <ArrowRight size={17} />
        </Link>
        <a href="#example" className="btn-secondary" style={{ fontSize: "16px", padding: "15px 32px" }}>
          Zobrazit příklad
        </a>
      </div>

      <div
        className="anim-blur-in"
        style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, animationDelay: "0.7s" }}
      >
        <p style={{ fontSize: "11px", color: "var(--text-dim)", letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 600 }}>
          Funguje s
        </p>
        <div style={{ display: "flex", gap: 36, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
          {["ChatGPT", "Claude", "Gemini", "Llama", "Jakékoliv AI"].map((name) => (
            <span key={name} style={{ fontSize: "15px", color: "var(--text-dim)", fontWeight: 500 }}>
              {name}
            </span>
          ))}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 32,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 6,
          color: "var(--text-dim)",
          fontSize: "11px",
          letterSpacing: "0.1em",
          textTransform: "uppercase",
        }}
        className="anim-float"
      >
        <span>Rolovat</span>
        <span>↓</span>
      </div>
    </section>
  );
}

/* ─── Příklad ─── */
function ExampleSection() {
  const { ref, inView } = useInView();
  const mobile = useIsMobile();

  return (
    <section
      id="example"
      ref={ref}
      style={{ padding: "100px 24px", maxWidth: 1100, margin: "0 auto", position: "relative", zIndex: 1 }}
    >
      <div style={{ textAlign: "center", marginBottom: 64 }}>
        <div className="section-pill" style={{ marginBottom: 20 }}>
          <Wand2 size={13} />
          Skutečná proměna
        </div>
        <h2
          style={{
            fontSize: "clamp(28px, 4vw, 48px)",
            fontWeight: 800,
            letterSpacing: "-0.03em",
            opacity: inView ? 1 : 0,
            transform: inView ? "translateY(0)" : "translateY(24px)",
            filter: inView ? "blur(0px)" : "blur(6px)",
            transition: "all 0.7s ease",
          }}
        >
          Viz <span className="gradient-text">rozdíl</span>
        </h2>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
        {/* Před */}
        <div
          className="glass"
          style={{
            padding: "32px",
            opacity: inView ? 1 : 0,
            transform: inView ? "translateX(0)" : "translateX(-32px)",
            filter: inView ? "blur(0px)" : "blur(4px)",
            transition: "all 0.7s ease 0.1s",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <XCircle size={18} color="#f87171" />
            <span style={{ fontWeight: 700, fontSize: "18px", color: "#f87171" }}>před</span>
          </div>
          <div
            style={{
              background: "rgba(248,113,113,0.05)",
              border: "1px solid rgba(248,113,113,0.12)",
              borderRadius: "12px",
              padding: "20px",
              marginBottom: 24,
              minHeight: "120px",
            }}
          >
            <p style={{ color: "var(--text-muted)", fontSize: "16px", lineHeight: 1.7 }}>
              Napiš mi blogový příspěvek o mém nápadu.
            </p>
          </div>
          <p style={{ fontSize: "11px", color: "#f87171", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 14 }}>
            Problémy:
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              "Příliš vágní — AI neví, co je \"můj nápad\"",
              "Není uvedena cílová skupina ani kontext",
              "Chybí tón, styl a požadovaný formát",
              "Výsledky budou generické a nepoužitelné",
            ].map((p) => (
              <div key={p} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <XCircle size={14} color="#f87171" style={{ flexShrink: 0, marginTop: 2 }} />
                <span style={{ fontSize: "13px", color: "var(--text-dim)", lineHeight: 1.5 }}>{p}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Po */}
        <div
          className="glass-strong"
          style={{
            padding: "32px",
            opacity: inView ? 1 : 0,
            transform: inView ? "translateX(0)" : "translateX(32px)",
            filter: inView ? "blur(0px)" : "blur(4px)",
            transition: "all 0.7s ease 0.2s",
            borderColor: "rgba(0,255,178,0.2)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <CheckCircle2 size={18} color="var(--mint)" />
            <span style={{ fontWeight: 700, fontSize: "18px", color: "var(--mint)" }}>po</span>
          </div>
          <div
            style={{
              background: "rgba(0,255,178,0.04)",
              border: "1px solid rgba(0,255,178,0.14)",
              borderRadius: "12px",
              padding: "20px",
              marginBottom: 24,
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            {[
              { label: "### Role", text: "Jednej jako zkušený copywriter specializující se na SaaS produkty." },
              { label: "### Cíl", text: "Napiš blogový příspěvek oznamující nový AI nástroj pro produktivitu." },
              { label: "### Kontext", text: "Cílová skupina: projektoví manažeři ve středních firmách. Tón: profesionální, ale přátelský." },
              { label: "### Formát výstupu", text: "Blogový příspěvek s nadpisem, 3–4 sekcemi a jasnou výzvou k akci. Cca 800 slov." },
            ].map(({ label, text }) => (
              <div key={label}>
                <p style={{ fontSize: "11px", fontWeight: 700, color: "var(--mint)", letterSpacing: "0.04em", marginBottom: 4 }}>
                  {label}
                </p>
                <p style={{ fontSize: "13px", color: "var(--text-muted)", lineHeight: 1.6 }}>{text}</p>
              </div>
            ))}
          </div>
          <p style={{ fontSize: "11px", color: "var(--mint)", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 14 }}>
            Přínosy:
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              "Jasně definovaná role a odbornost",
              "Konkrétní cíl a cílová skupina",
              "Přesné požadavky na formát a délku",
              "Dostaneš kvalitní a použitelné výsledky",
            ].map((b) => (
              <div key={b} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <CheckCircle2 size={14} color="var(--mint)" style={{ flexShrink: 0, marginTop: 2 }} />
                <span style={{ fontSize: "13px", color: "var(--text-muted)", lineHeight: 1.5 }}>{b}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Jak to funguje ─── */
function HowItWorks() {
  const { ref, inView } = useInView();

  const steps = [
    {
      icon: <Cpu size={24} color="var(--mint)" />,
      num: "1",
      title: "Popiš",
      desc: "Řekni nám, co potřebuješ, srozumitelně — svůj cíl, publikum, požadovaný výstup a omezení.",
    },
    {
      icon: <Zap size={24} color="var(--magenta)" />,
      num: "2",
      title: "Vygeneruj",
      desc: "Naše AI strukturuje tvůj nápad do optimalizovaného promptu s doporučením nejlepšího modelu.",
    },
    {
      icon: <ArrowRight size={24} color="var(--mint)" />,
      num: "3",
      title: "Použij",
      desc: "Zkopíruj prompt a vlož ho do ChatGPT, Claude, Gemini nebo jakéhokoliv AI — a získej lepší výsledky.",
    },
  ];

  return (
    <section
      id="how"
      ref={ref}
      style={{ padding: "100px 24px", maxWidth: 1100, margin: "0 auto", position: "relative", zIndex: 1 }}
    >
      <div style={{ textAlign: "center", marginBottom: 64 }}>
        <div className="section-pill" style={{ marginBottom: 20 }}>
          <Star size={13} />
          Jednoduchý 3-krokový proces
        </div>
        <h2 style={{ fontSize: "clamp(28px, 4vw, 48px)", fontWeight: 800, letterSpacing: "-0.03em" }}>
          Jak to funguje
        </h2>
        <p style={{ color: "var(--text-muted)", marginTop: 16, maxWidth: 440, margin: "16px auto 0", fontSize: "16px", lineHeight: 1.6 }}>
          Od nápadu k optimalizovanému promptu za vteřiny — bez znalosti prompt engineeringu.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 24 }}>
        {steps.map((step, i) => (
          <div
            key={step.title}
            className="glass glass-hover"
            style={{
              padding: "36px 28px",
              textAlign: "center",
              opacity: inView ? 1 : 0,
              transform: inView ? "translateY(0)" : "translateY(32px)",
              filter: inView ? "blur(0px)" : "blur(4px)",
              transition: `all 0.6s ease ${i * 0.12}s`,
            }}
          >
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: "14px",
                background: "rgba(0,255,178,0.07)",
                border: "1px solid rgba(0,255,178,0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 16px",
              }}
            >
              {step.icon}
            </div>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                background: "var(--mint)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "13px",
                fontWeight: 800,
                color: "#08070e",
                margin: "0 auto 20px",
              }}
            >
              {step.num}
            </div>
            <h3 style={{ fontSize: "20px", fontWeight: 700, marginBottom: 12 }}>{step.title}</h3>
            <p style={{ fontSize: "14px", color: "var(--text-muted)", lineHeight: 1.7 }}>{step.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ─── Ceny ─── */
function PricingSection() {
  const { ref, inView } = useInView();

  const plans = [
    {
      name: "Zdarma",
      price: "0 Kč",
      period: "navždy",
      description: "Vyzkoušej a přesvědč se",
      features: ["3 prompty celkem", "Celý 5-krokový průvodce", "Doporučení AI modelu", "Kopíruj a používej ihned"],
      cta: "Začít zdarma",
      href: "/build",
      featured: false,
      icon: <Globe size={18} />,
    },
    {
      name: "Pro",
      price: "199 Kč",
      period: "za měsíc",
      description: "Pro ty, kdo tvoří prompty denně",
      features: [
        "Neomezené prompty",
        "Plná historie promptů",
        "Prioritní generování",
        "Export do PDF / Notion",
        "Pokročilý výběr AI modelu",
      ],
      cta: "Spustit Pro →",
      href: "/build",
      featured: true,
      icon: <Zap size={18} />,
      badge: "Nejoblíbenější",
    },
    {
      name: "Tým",
      price: "699 Kč",
      period: "za měsíc",
      description: "Pro týmy vyvíjející AI produkty",
      features: [
        "Vše z plánu Pro",
        "Až 10 členů",
        "Sdílená knihovna promptů",
        "Přístup přes API",
        "Prioritní podpora",
      ],
      cta: "Spustit Tým →",
      href: "/build",
      featured: false,
      icon: <Crown size={18} />,
    },
  ];

  return (
    <section
      id="pricing"
      ref={ref}
      style={{ padding: "100px 24px", maxWidth: 1100, margin: "0 auto", position: "relative", zIndex: 1 }}
    >
      <div style={{ textAlign: "center", marginBottom: 64 }}>
        <div className="section-pill" style={{ marginBottom: 20 }}>
          <Shield size={13} />
          Jednoduché ceny
        </div>
        <h2 style={{ fontSize: "clamp(28px, 4vw, 48px)", fontWeight: 800, letterSpacing: "-0.03em" }}>
          Začni zdarma.{" "}
          <span className="gradient-text">Škáluj až budeš připraven.</span>
        </h2>
        <p style={{ color: "var(--text-muted)", marginTop: 16, fontSize: "16px" }}>
          K zahájení není potřeba kreditní karta.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
        {plans.map((plan, i) => (
          <div
            key={plan.name}
            className={`pricing-card ${plan.featured ? "featured" : ""}`}
            style={{
              opacity: inView ? 1 : 0,
              transform: inView ? "translateY(0)" : "translateY(32px)",
              filter: inView ? "blur(0px)" : "blur(4px)",
              transition: `all 0.6s ease ${i * 0.12}s`,
              position: "relative",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {plan.badge && (
              <div style={{ textAlign: "center", marginBottom: 20 }}>
                <span
                  style={{
                    display: "inline-block",
                    background: "var(--mint)",
                    color: "#08070e",
                    fontSize: "11px",
                    fontWeight: 800,
                    padding: "4px 16px",
                    borderRadius: "100px",
                    letterSpacing: "0.05em",
                  }}
                >
                  {plan.badge}
                </span>
              </div>
            )}
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "10px",
                  background: plan.featured ? "rgba(0,255,178,0.12)" : "rgba(255,255,255,0.04)",
                  border: `1px solid ${plan.featured ? "rgba(0,255,178,0.25)" : "rgba(95,95,113,0.25)"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: plan.featured ? "var(--mint)" : "var(--text-muted)",
                }}
              >
                {plan.icon}
              </div>
              <div>
                <p style={{ fontWeight: 700, fontSize: "16px" }}>{plan.name}</p>
                <p style={{ fontSize: "12px", color: "var(--text-dim)" }}>{plan.description}</p>
              </div>
            </div>
            <div style={{ marginBottom: 28 }}>
              <span style={{ fontSize: "44px", fontWeight: 900, letterSpacing: "-0.03em" }}>{plan.price}</span>
              <span style={{ fontSize: "14px", color: "var(--text-dim)", marginLeft: 8 }}>/{plan.period}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 32, flex: 1 }}>
              {plan.features.map((f) => (
                <div key={f} style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <Check size={15} color={plan.featured ? "var(--mint)" : "var(--text-muted)"} />
                  <span style={{ fontSize: "14px", color: "var(--text-muted)" }}>{f}</span>
                </div>
              ))}
            </div>
            <Link
              href={plan.href}
              className={plan.featured ? "btn-primary" : "btn-secondary"}
              style={{ width: "100%", justifyContent: "center", display: "flex", marginTop: "auto" }}
            >
              {plan.cta}
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ─── CTA Banner ─── */
function CtaBanner() {
  const { ref, inView } = useInView();
  return (
    <section ref={ref} style={{ padding: "80px 24px 120px", textAlign: "center", position: "relative", zIndex: 1 }}>
      <div
        className="glass-strong"
        style={{
          maxWidth: 700,
          margin: "0 auto",
          padding: "56px 40px",
          opacity: inView ? 1 : 0,
          transform: inView ? "translateY(0)" : "translateY(28px)",
          filter: inView ? "blur(0px)" : "blur(6px)",
          transition: "all 0.7s ease",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-50%",
            left: "50%",
            transform: "translateX(-50%)",
            width: 400,
            height: 300,
            background: "radial-gradient(circle, rgba(0,255,178,0.1) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />
        <Sparkles size={32} color="var(--mint)" style={{ margin: "0 auto 20px" }} />
        <h2 style={{ fontSize: "clamp(24px, 4vw, 40px)", fontWeight: 800, marginBottom: 16, letterSpacing: "-0.03em" }}>
          Připraven tvořit svůj první dokonalý prompt?
        </h2>
        <p style={{ color: "var(--text-muted)", fontSize: "16px", marginBottom: 36, lineHeight: 1.7 }}>
          3 prompty zdarma. Bez kreditní karty. Bez registrace.
        </p>
        <Link href="/build" className="btn-primary" style={{ fontSize: "16px", padding: "16px 40px" }}>
          Začít tvořit <ArrowRight size={17} />
        </Link>
      </div>
    </section>
  );
}

/* ─── Footer ─── */
function Footer() {
  return (
    <footer
      style={{
        borderTop: "1px solid rgba(95,95,113,0.18)",
        padding: "40px 24px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 16,
        maxWidth: 1100,
        margin: "0 auto",
        position: "relative",
        zIndex: 1,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div
          style={{
            width: 28,
            height: 28,
            background: "var(--mint)",
            borderRadius: "7px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Sparkles size={13} color="#08070e" />
        </div>
        <span style={{ fontWeight: 700, fontSize: "15px" }}>
          Prompt<span style={{ color: "var(--mint)" }}>Craft</span>
        </span>
      </div>
      <p style={{ fontSize: "13px", color: "var(--text-dim)" }}>
        © 2026 PromptCraft. Tvoř lepší výsledky s AI.
      </p>
      <div style={{ display: "flex", gap: 20 }}>
        {["Soukromí", "Podmínky", "Kontakt"].map((l) => (
          <a
            key={l}
            href="#"
            style={{ fontSize: "13px", color: "var(--text-dim)", textDecoration: "none" }}
            onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "var(--mint)")}
            onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "var(--text-dim)")}
          >
            {l}
          </a>
        ))}
      </div>
    </footer>
  );
}

/* ─── Stránka ─── */
export default function HomePage() {
  return (
    <>
      <OrbBackground />
      <Navbar />
      <main style={{ position: "relative", zIndex: 1 }}>
        <HeroSection />
        <ExampleSection />
        <HowItWorks />
        <PricingSection />
        <CtaBanner />
      </main>
      <Footer />
    </>
  );
}
