"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, History, Menu, X } from "lucide-react";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [freeCount, setFreeCount] = useState(0);
  const pathname = usePathname();

  useEffect(() => {
    const stored = localStorage.getItem("promptcraft_free_count");
    if (stored) setFreeCount(parseInt(stored));
  }, []);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const remaining = Math.max(0, 3 - freeCount);

  // suppress unused warning — pathname used for future active-link styling
  void pathname;

  return (
    <nav
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        padding: "0 24px",
        height: "64px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        transition: "all 0.3s ease",
        background: scrolled ? "rgba(8,7,14,0.88)" : "transparent",
        backdropFilter: scrolled ? "blur(24px)" : "none",
        WebkitBackdropFilter: scrolled ? "blur(24px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(95,95,113,0.2)" : "1px solid transparent",
      }}
    >
      {/* Logo */}
      <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "10px" }}>
        <div
          style={{
            width: 32,
            height: 32,
            background: "var(--mint)",
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 16px rgba(0,255,178,0.35)",
          }}
        >
          <Sparkles size={16} color="#08070e" />
        </div>
        <span style={{ fontWeight: 700, fontSize: "17px", color: "var(--text)", letterSpacing: "-0.02em" }}>
          Prompt<span style={{ color: "var(--mint)" }}>Craft</span>
        </span>
      </Link>

      {/* Desktopová navigace */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }} className="hidden-mobile">
        {[
          { label: "O nás", href: "/#about" },
          { label: "Příklad", href: "/#example" },
          { label: "Jak to funguje", href: "/#how" },
          { label: "Ceny", href: "/#pricing" },
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            style={{
              color: "var(--text-muted)",
              textDecoration: "none",
              fontSize: "14px",
              fontWeight: 500,
              padding: "6px 14px",
              borderRadius: "8px",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
              (e.target as HTMLElement).style.color = "var(--text)";
              (e.target as HTMLElement).style.background = "rgba(255,255,255,0.05)";
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLElement).style.color = "var(--text-muted)";
              (e.target as HTMLElement).style.background = "transparent";
            }}
          >
            {item.label}
          </a>
        ))}
      </div>

      {/* Pravá strana */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        {remaining > 0 && (
          <div
            style={{
              padding: "5px 12px",
              borderRadius: "100px",
              background: "rgba(245,158,11,0.1)",
              border: "1px solid rgba(245,158,11,0.2)",
              fontSize: "12px",
              fontWeight: 600,
              color: "var(--gold)",
            }}
            className="hidden-mobile"
          >
            {remaining} {remaining === 1 ? "prompt" : remaining < 5 ? "prompty" : "promptů"} zdarma
          </div>
        )}

        <Link
          href="/history"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "7px 14px",
            borderRadius: "8px",
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(95,95,113,0.28)",
            color: "var(--text-muted)",
            textDecoration: "none",
            fontSize: "13px",
            fontWeight: 500,
            transition: "all 0.2s ease",
          }}
          className="hidden-mobile"
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.color = "var(--text)";
            (e.currentTarget as HTMLElement).style.borderColor = "rgba(0,255,178,0.2)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
            (e.currentTarget as HTMLElement).style.borderColor = "rgba(95,95,113,0.28)";
          }}
        >
          <History size={14} />
          Historie
        </Link>

        <Link href="/build" className="btn-primary" style={{ padding: "8px 20px", fontSize: "14px" }}>
          Tvořit →
        </Link>

        {/* Mobilní burger */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          style={{
            background: "none",
            border: "none",
            color: "var(--text-muted)",
            cursor: "pointer",
            padding: "4px",
            display: "none",
          }}
          className="show-mobile"
          aria-label="Přepnout menu"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobilní menu */}
      {menuOpen && (
        <div
          style={{
            position: "absolute",
            top: "64px",
            left: 0,
            right: 0,
            background: "rgba(8,7,14,0.97)",
            backdropFilter: "blur(24px)",
            borderBottom: "1px solid rgba(95,95,113,0.2)",
            padding: "16px 24px",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
            animation: "fadeInUp 0.2s ease",
          }}
        >
          {[
            { label: "O nás", href: "/#about" },
            { label: "Příklad", href: "/#example" },
            { label: "Jak to funguje", href: "/#how" },
            { label: "Ceny", href: "/#pricing" },
            { label: "Historie", href: "/history" },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              style={{
                color: "var(--text-muted)",
                textDecoration: "none",
                fontSize: "15px",
                fontWeight: 500,
                padding: "12px 4px",
                borderBottom: "1px solid rgba(255,255,255,0.05)",
              }}
            >
              {item.label}
            </a>
          ))}
          {remaining > 0 && (
            <div style={{ padding: "12px 4px", color: "var(--gold)", fontSize: "13px", fontWeight: 600 }}>
              {remaining} {remaining === 1 ? "prompt" : "prompty"} zdarma zbývají
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
