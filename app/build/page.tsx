"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Sparkles, ArrowRight, ArrowLeft, Check, Copy, CheckCircle2,
  Zap, RefreshCw, History, Lock, Star, X,
} from "lucide-react";
import { MessageDock, AI_MODELS, type Character } from "@/components/ui/message-dock";

/* ─── Typy ─── */
interface BuildData {
  task: string;
  audience: string;
  format: string;
  tone: string;
  requirements: string;
}

interface GeneratedResult {
  prompt: string;
  model: string;
  modelReason: string;
  improvements: string[];
}

interface HistoryEntry {
  id: string;
  task: string;
  result: GeneratedResult;
  createdAt: string;
}

const FREE_LIMIT = 3;
const STORAGE_KEY = "promptcraft_free_count";
const HISTORY_KEY = "promptcraft_history";

/* ─── Možnosti formátu ─── */
const FORMAT_OPTIONS = [
  { label: "📝 Podrobná esej", value: "Detailed essay with paragraphs" },
  { label: "📋 Odrážkový seznam", value: "Bullet-point list" },
  { label: "💻 Kód + vysvětlení", value: "Code snippet with explanation" },
  { label: "📧 Email / zpráva", value: "Professional email or message" },
  { label: "🎯 Průvodce krok za krokem", value: "Step-by-step numbered guide" },
  { label: "📊 Tabulka / srovnání", value: "Structured table or comparison" },
  { label: "🎨 Kreativní psaní", value: "Creative narrative or story" },
  { label: "✍️ Vlastní…", value: "custom" },
];

/* ─── Možnosti tónu ─── */
const TONE_OPTIONS = [
  { label: "💼 Profesionální", value: "Professional and authoritative" },
  { label: "🤝 Přátelský", value: "Friendly and approachable" },
  { label: "🎓 Akademický", value: "Academic and rigorous" },
  { label: "⚡ Odvážný a přímý", value: "Bold, direct, and confident" },
  { label: "😄 Neformální", value: "Casual and conversational" },
  { label: "🔬 Technický", value: "Technical and precise" },
];

/* ─── Pozadí ─── */
function OrbBg() {
  return (
    <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
      <div
        style={{
          position: "absolute",
          width: 500,
          height: 500,
          top: "-15%",
          left: "-10%",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(0,255,178,0.12) 0%, transparent 70%)",
          filter: "blur(60px)",
          animation: "orbFloat 18s ease-in-out infinite",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 400,
          height: 400,
          bottom: "5%",
          right: "-8%",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(220,31,255,0.07) 0%, transparent 70%)",
          filter: "blur(60px)",
          animation: "orbFloat 22s ease-in-out infinite",
          animationDelay: "-10s",
        }}
      />
    </div>
  );
}

/* ─── Platební brána ─── */
function PaywallModal({ onClose }: { onClose: () => void }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(8,7,14,0.9)",
        backdropFilter: "blur(12px)",
        zIndex: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        animation: "fadeIn 0.2s ease",
      }}
    >
      <div
        className="glass-strong"
        style={{
          maxWidth: 480,
          width: "100%",
          padding: "40px",
          textAlign: "center",
          position: "relative",
          animation: "fadeInUp 0.3s ease",
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: 16,
            right: 16,
            background: "none",
            border: "none",
            color: "var(--text-dim)",
            cursor: "pointer",
            padding: 4,
          }}
        >
          <X size={18} />
        </button>

        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: "16px",
            background: "rgba(245,158,11,0.15)",
            border: "1px solid rgba(245,158,11,0.25)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 20px",
          }}
        >
          <Lock size={24} color="var(--gold)" />
        </div>

        <h2 style={{ fontSize: "24px", fontWeight: 800, marginBottom: 12, letterSpacing: "-0.02em" }}>
          Využil jsi{" "}
          <span style={{ color: "var(--gold)" }}>3 bezplatné prompty</span>
        </h2>
        <p style={{ color: "var(--text-muted)", fontSize: "15px", lineHeight: 1.7, marginBottom: 32 }}>
          Přejdi na Pro pro neomezené generování promptů, plnou historii a prioritní přístup k AI.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 32, textAlign: "left" }}>
          {[
            "Neomezené generování promptů",
            "Plná historie a vyhledávání promptů",
            "Prioritní rychlost generování",
            "Export do PDF, Notion a dalších",
          ].map((f) => (
            <div key={f} style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <CheckCircle2 size={15} color="var(--mint)" />
              <span style={{ fontSize: "14px", color: "var(--text-muted)" }}>{f}</span>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <button className="btn-gold" style={{ width: "100%", justifyContent: "center" }}>
            <Star size={16} />
            Přejít na Pro — $9/měs.
          </button>
          <button
            onClick={onClose}
            className="btn-secondary"
            style={{ width: "100%", justifyContent: "center", fontSize: "14px" }}
          >
            Možná později
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Zobrazení výsledku ─── */
function ResultDisplay({ result, onReset }: { result: GeneratedResult; onReset: () => void }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(result.prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const modelColors: Record<string, string> = {
    Claude: "#a78bfa",
    ChatGPT: "#4ade80",
    "GPT-4": "#4ade80",
    Gemini: "#60a5fa",
    Llama: "#fb923c",
    "Any AI": "#00ffb2",
  };

  const renderPrompt = (text: string) =>
    text.split("\n").map((line, i) => {
      if (line.startsWith("###"))
        return (
          <div key={i} style={{ color: "var(--mint)", fontWeight: 700, fontSize: "12px", letterSpacing: "0.06em", textTransform: "uppercase", marginTop: i > 0 ? 20 : 0, marginBottom: 6 }}>
            {line.replace("###", "").trim()}
          </div>
        );
      if (line === "") return <div key={i} style={{ height: 4 }} />;
      return (
        <div key={i} style={{ color: "var(--text-muted)", fontSize: "14px", lineHeight: 1.8 }}>
          {line}
        </div>
      );
    });

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        padding: "80px 24px 40px",
        maxWidth: 800,
        margin: "0 auto",
        position: "relative",
        zIndex: 1,
        animation: "fadeInUp 0.6s ease",
      }}
    >
      {/* Záhlaví */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 40 }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: "12px",
            background: "rgba(0,255,178,0.1)",
            border: "1px solid rgba(0,255,178,0.25)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Sparkles size={20} color="var(--mint)" />
        </div>
        <div>
          <h1 style={{ fontSize: "22px", fontWeight: 800, letterSpacing: "-0.02em" }}>
            Tvůj prompt je připraven ✨
          </h1>
          <p style={{ fontSize: "13px", color: "var(--text-dim)", marginTop: 2 }}>
            Optimalizován a připraven k použití
          </p>
        </div>
      </div>

      {/* Odznak modelu */}
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          padding: "8px 16px",
          borderRadius: "100px",
          background: `${modelColors[result.model] || "var(--mint)"}18`,
          border: `1px solid ${modelColors[result.model] || "var(--mint)"}30`,
          marginBottom: 24,
          alignSelf: "flex-start",
        }}
      >
        <Zap size={13} color={modelColors[result.model] || "var(--mint)"} />
        <span style={{ fontSize: "13px", fontWeight: 700, color: modelColors[result.model] || "var(--mint)" }}>
          Doporučeno: {result.model}
        </span>
        <span style={{ fontSize: "12px", color: "var(--text-dim)" }}>— {result.modelReason}</span>
      </div>

      {/* Prompt */}
      <div className="glass-strong" style={{ padding: "28px", marginBottom: 24, position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
          <p style={{ fontSize: "11px", color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 600 }}>
            Sestavený prompt
          </p>
          <button
            onClick={handleCopy}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "6px 14px",
              borderRadius: "8px",
              background: copied ? "rgba(0,255,178,0.1)" : "rgba(255,255,255,0.05)",
              border: `1px solid ${copied ? "rgba(0,255,178,0.35)" : "rgba(255,255,255,0.08)"}`,
              color: copied ? "var(--mint)" : "var(--text-muted)",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: 600,
              transition: "all 0.2s ease",
              fontFamily: "inherit",
            }}
          >
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? "Zkopírováno!" : "Kopírovat"}
          </button>
        </div>
        <div style={{ fontFamily: "var(--font-geist-mono, monospace)" }}>
          {renderPrompt(result.prompt)}
        </div>
      </div>

      {/* Co jsme vylepšili */}
      <div className="glass" style={{ padding: "24px", marginBottom: 32 }}>
        <p style={{ fontSize: "12px", color: "var(--mint)", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 700, marginBottom: 16 }}>
          Co jsme vylepšili
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
          {result.improvements.map((imp) => (
            <div key={imp} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
              <CheckCircle2 size={14} color="var(--mint)" style={{ flexShrink: 0, marginTop: 2 }} />
              <span style={{ fontSize: "13px", color: "var(--text-muted)", lineHeight: 1.5 }}>{imp}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Akce */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <button onClick={onReset} className="btn-primary" style={{ fontSize: "14px", padding: "12px 24px" }}>
          <RefreshCw size={15} />
          Nový prompt
        </button>
        <Link href="/history" className="btn-secondary" style={{ fontSize: "14px", padding: "12px 24px" }}>
          <History size={15} />
          Zobrazit historii
        </Link>
        <button onClick={handleCopy} className="btn-secondary" style={{ fontSize: "14px", padding: "12px 24px" }}>
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? "Zkopírováno!" : "Kopírovat prompt"}
        </button>
      </div>
    </div>
  );
}

/* ─── Hlavní průvodce ─── */
export default function BuildPage() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<BuildData>({ task: "", audience: "", format: "", tone: "", requirements: "" });
  const [customFormat, setCustomFormat] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GeneratedResult | null>(null);
  const [showPaywall, setShowPaywall] = useState(false);
  const [freeCount, setFreeCount] = useState(0);
  const [targetModel, setTargetModel] = useState("Any AI");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const TOTAL_STEPS = 5;

  const handleModelSelect = (character: Character) => {
    if (character.name !== "_pad") setTargetModel(character.name);
  };

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) setFreeCount(parseInt(stored));
  }, []);

  useEffect(() => {
    if (textareaRef.current && step <= TOTAL_STEPS) {
      setTimeout(() => textareaRef.current?.focus(), 300);
    }
  }, [step]);

  const canContinue = () => {
    if (step === 1) return data.task.trim().length > 0;
    if (step === 2) return true;
    if (step === 3) return data.format.length > 0;
    if (step === 4) return data.tone.length > 0;
    return true;
  };

  const handleNext = () => {
    if (step < TOTAL_STEPS) setStep(step + 1);
    else handleGenerate();
  };

  const handleBack = () => { if (step > 1) setStep(step - 1); };

  const handleGenerate = async () => {
    if (freeCount >= FREE_LIMIT) { setShowPaywall(true); return; }

    setLoading(true);
    const newCount = freeCount + 1;
    setFreeCount(newCount);
    localStorage.setItem(STORAGE_KEY, String(newCount));

    const effectiveFormat = data.format === "custom" ? customFormat : data.format;

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, format: effectiveFormat, targetModel }),
      });
      const json = await res.json();

      const entry: HistoryEntry = {
        id: crypto.randomUUID(),
        task: data.task,
        result: json,
        createdAt: new Date().toISOString(),
      };
      const existing: HistoryEntry[] = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      localStorage.setItem(HISTORY_KEY, JSON.stringify([entry, ...existing].slice(0, 50)));

      setResult(json);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setStep(1);
    setData({ task: "", audience: "", format: "", tone: "", requirements: "" });
    setCustomFormat("");
    setResult(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && canContinue()) {
      e.preventDefault();
      handleNext();
    }
  };

  /* ── Načítání ── */
  if (loading) {
    return (
      <>
        <OrbBg />
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            zIndex: 1,
            padding: 24,
            textAlign: "center",
          }}
        >
          <div style={{ marginBottom: 32, position: "relative" }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: "50%",
                border: "2px solid transparent",
                borderTopColor: "var(--mint)",
                borderRightColor: "var(--magenta)",
                animation: "spin 1s linear infinite",
                position: "absolute",
                inset: -8,
              }}
            />
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: "20px",
                background: "rgba(0,255,178,0.08)",
                border: "1px solid rgba(0,255,178,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Sparkles size={28} color="var(--mint)" />
            </div>
          </div>
          <h2 style={{ fontSize: "24px", fontWeight: 800, marginBottom: 12, letterSpacing: "-0.02em" }}>
            Tvoříme tvůj dokonalý prompt…
          </h2>
          <p style={{ color: "var(--text-dim)", fontSize: "15px" }}>
            Analyzujeme vstupy a sestavujeme optimální strukturu
          </p>
          <div style={{ display: "flex", gap: 8, marginTop: 32 }}>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: "var(--mint)",
                  animation: "pulseGlow 1.2s ease-in-out infinite",
                  animationDelay: `${i * 0.2}s`,
                }}
              />
            ))}
          </div>
        </div>
      </>
    );
  }

  /* ── Výsledek ── */
  if (result) {
    return (
      <>
        <OrbBg />
        <div style={{ position: "fixed", top: 20, left: 24, zIndex: 10 }}>
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
            <div style={{ width: 30, height: 30, background: "var(--mint)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Sparkles size={14} color="#08070e" />
            </div>
            <span style={{ fontWeight: 700, fontSize: "15px", color: "var(--text)" }}>
              Prompt<span style={{ color: "var(--mint)" }}>Craft</span>
            </span>
          </Link>
        </div>
        <ResultDisplay result={result} onReset={handleReset} />
      </>
    );
  }

  /* ── Konfigurace kroků ── */
  const steps = [
    {
      id: 1,
      progress: "KROK 1 Z 5",
      question: "S ČÍM TI MÁ AI POMOCI?",
      hint: "Popiš svůj cíl srozumitelně. Buď tak konkrétní, jak chceš.",
      type: "textarea",
      placeholder: "Napiš blogový příspěvek pro spuštění mého SaaS\nPomoz mi s React kódem\nVytvoř marketingový plán pro…",
      value: data.task,
      onChange: (v: string) => setData({ ...data, task: v }),
    },
    {
      id: 2,
      progress: "KROK 2 Z 5",
      question: "KDO JE TVOJE CÍLOVÁ SKUPINA?",
      hint: "Kdo bude číst výstup AI nebo z něj těžit? (volitelné — přeskoč pro pokračování)",
      type: "textarea",
      placeholder: "např. Vývojáři s 2+ lety zkušeností\nMalí podnikatelé v oblasti maloobchodu\nStudenti středních škol učící se chemii",
      value: data.audience,
      onChange: (v: string) => setData({ ...data, audience: v }),
    },
    {
      id: 3,
      progress: "KROK 3 Z 5",
      question: "V JAKÉM FORMÁTU MÁ BÝT VÝSTUP?",
      hint: "Vyber formát, který odpovídá tvému použití.",
      type: "options",
      options: FORMAT_OPTIONS,
      value: data.format,
      onChange: (v: string) => setData({ ...data, format: v }),
    },
    {
      id: 4,
      progress: "KROK 4 Z 5",
      question: "JAKÝ TÓN A STYL PREFERUJEŠ?",
      hint: "To ovlivňuje, jak AI komunikuje.",
      type: "options",
      options: TONE_OPTIONS,
      value: data.tone,
      onChange: (v: string) => setData({ ...data, tone: v }),
    },
    {
      id: 5,
      progress: "KROK 5 Z 5",
      question: "MÁŠ SPECIFICKÉ POŽADAVKY NEBO OMEZENÍ?",
      hint: "Počet slov, věci k vyhnutí, příklady, konkrétní zdroje… nebo přeskoč.",
      type: "textarea",
      placeholder: "např. Max 500 slov. Vyhni se odborným termínům. Zahrň výzvu k akci.\nMusí odpovídat firemnímu stylovému průvodci.\nSoustřeď se na přínosy, ne na funkce.",
      value: data.requirements,
      onChange: (v: string) => setData({ ...data, requirements: v }),
    },
  ];

  const currentStep = steps[step - 1];
  const progress = (step / TOTAL_STEPS) * 100;

  return (
    <>
      <OrbBg />
      {showPaywall && <PaywallModal onClose={() => setShowPaywall(false)} />}

      {/* Horní lišta */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: 60,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 24px",
          background: "rgba(8,7,14,0.88)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(95,95,113,0.18)",
          zIndex: 50,
        }}
      >
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
          <div style={{ width: 28, height: 28, background: "var(--mint)", borderRadius: "7px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Sparkles size={13} color="#08070e" />
          </div>
          <span style={{ fontWeight: 700, fontSize: "14px", color: "var(--text)" }}>
            Prompt<span style={{ color: "var(--mint)" }}>Craft</span>
          </span>
        </Link>

        {/* Progress bar */}
        <div style={{ flex: 1, maxWidth: 320, margin: "0 32px" }}>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          {/* Odznak vybraného modelu */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 12px",
              borderRadius: "100px",
              background: targetModel !== "Any AI" ? "rgba(0,255,178,0.1)" : "rgba(255,255,255,0.03)",
              border: targetModel !== "Any AI" ? "1px solid rgba(0,255,178,0.28)" : "1px solid rgba(95,95,113,0.2)",
              transition: "all 0.3s ease",
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: targetModel !== "Any AI" ? "var(--mint)" : "rgba(255,255,255,0.15)",
                display: "inline-block",
                transition: "background 0.3s ease",
              }}
            />
            <span
              style={{
                fontSize: "11px",
                fontWeight: 600,
                color: targetModel !== "Any AI" ? "var(--mint)" : "var(--text-dim)",
                letterSpacing: "0.04em",
                transition: "color 0.3s ease",
              }}
            >
              {targetModel}
            </span>
          </div>

          <div style={{ fontSize: "12px", color: "var(--text-dim)", fontWeight: 600, letterSpacing: "0.04em" }}>
            {Math.max(0, FREE_LIMIT - freeCount)} zdarma zbývá
          </div>
        </div>
      </div>

      {/* Hlavní obsah */}
      <div
        key={step}
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "80px 24px 110px",
          position: "relative",
          zIndex: 1,
          animation: "fadeInUp 0.4s ease",
        }}
      >
        <div style={{ width: "100%", maxWidth: 680 }}>
          {/* Indikátor kroku */}
          <p
            style={{
              fontSize: "12px",
              color: "var(--mint)",
              fontWeight: 700,
              letterSpacing: "0.1em",
              textAlign: "center",
              marginBottom: 20,
            }}
          >
            {currentStep.progress}
          </p>

          {/* Otázka */}
          <h1
            style={{
              fontSize: "clamp(22px, 4vw, 36px)",
              fontWeight: 900,
              textAlign: "center",
              lineHeight: 1.15,
              letterSpacing: "-0.02em",
              marginBottom: 12,
            }}
          >
            {currentStep.question}
          </h1>

          {/* Nápověda */}
          <p
            style={{
              textAlign: "center",
              color: "var(--text-dim)",
              fontSize: "14px",
              marginBottom: 32,
              lineHeight: 1.6,
            }}
          >
            {currentStep.hint}
          </p>

          {/* Vstup */}
          {currentStep.type === "textarea" && (
            <textarea
              ref={textareaRef}
              className="prompt-input"
              rows={6}
              placeholder={currentStep.placeholder}
              value={currentStep.value}
              onChange={(e) => currentStep.onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              style={{ marginBottom: 16 }}
            />
          )}

          {currentStep.type === "options" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10, marginBottom: 16 }}>
              {currentStep.options?.map((opt) => (
                <button
                  key={opt.value}
                  className={`option-btn ${currentStep.value === opt.value ? "selected" : ""}`}
                  onClick={() => currentStep.onChange(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
              {currentStep.id === 3 && currentStep.value === "custom" && (
                <div style={{ gridColumn: "1 / -1" }}>
                  <textarea
                    className="prompt-input"
                    rows={3}
                    placeholder="Popiš formát, který potřebuješ…"
                    value={customFormat}
                    onChange={(e) => setCustomFormat(e.target.value)}
                    style={{ marginTop: 8 }}
                    autoFocus
                  />
                </div>
              )}
            </div>
          )}

          {/* Klávesová nápověda */}
          {currentStep.type === "textarea" && (
            <p style={{ textAlign: "center", color: "var(--text-dim)", fontSize: "12px", marginBottom: 28 }}>
              Stiskni{" "}
              <kbd style={{ background: "rgba(0,255,178,0.08)", border: "1px solid rgba(0,255,178,0.2)", borderRadius: 5, padding: "2px 8px", color: "var(--mint)", fontFamily: "inherit", fontSize: "12px" }}>
                Enter
              </kbd>{" "}
              pro pokračování •{" "}
              <kbd style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(95,95,113,0.2)", borderRadius: 5, padding: "2px 8px", color: "var(--text-dim)", fontFamily: "inherit", fontSize: "12px" }}>
                Shift + Enter
              </kbd>{" "}
              pro nový řádek
            </p>
          )}

          {/* Navigace */}
          <div style={{ display: "flex", gap: 12, justifyContent: "center", alignItems: "center" }}>
            {step > 1 && (
              <button onClick={handleBack} className="btn-secondary" style={{ padding: "14px 24px", fontSize: "14px" }}>
                <ArrowLeft size={15} />
                Zpět
              </button>
            )}
            <button
              onClick={handleNext}
              className="btn-primary"
              disabled={!canContinue()}
              style={{
                padding: "14px 36px",
                fontSize: "15px",
                opacity: canContinue() ? 1 : 0.4,
                cursor: canContinue() ? "pointer" : "not-allowed",
              }}
            >
              {step === TOTAL_STEPS ? (
                <>
                  <Sparkles size={16} />
                  Sestavit prompt
                </>
              ) : (
                <>
                  Pokračovat
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>

          {/* Tečky kroků */}
          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 32 }}>
            {steps.map((s) => (
              <button
                key={s.id}
                onClick={() => s.id < step && setStep(s.id)}
                style={{
                  width: s.id === step ? 24 : 8,
                  height: 8,
                  borderRadius: 4,
                  background: s.id === step
                    ? "linear-gradient(90deg, var(--mint), var(--magenta))"
                    : s.id < step
                    ? "rgba(0,255,178,0.4)"
                    : "rgba(255,255,255,0.1)",
                  border: "none",
                  cursor: s.id < step ? "pointer" : "default",
                  padding: 0,
                  transition: "all 0.3s ease",
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Výběr AI modelu */}
      <MessageDock
        characters={AI_MODELS}
        onCharacterSelect={handleModelSelect}
        onMessageSend={(_, character) => handleModelSelect(character)}
        placeholder={(name) => `Optimalizovat prompt pro ${name} →`}
        expandedWidth={380}
        closeOnSend={true}
        closeOnClickOutside={true}
        autoFocus={false}
      />
    </>
  );
}
