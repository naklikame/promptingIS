"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Sparkles, History, Copy, Trash2, ChevronRight, Check,
  Search, Zap, Clock,
} from "lucide-react";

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

const HISTORY_KEY = "promptcraft_history";

const modelColors: Record<string, string> = {
  Claude: "#a78bfa",
  ChatGPT: "#4ade80",
  "GPT-4": "#4ade80",
  Gemini: "#60a5fa",
  Llama: "#fb923c",
  "Any AI": "#00ffb2",
};

/* ─── Modální okno s detailem promptu ─── */
function PromptModal({ entry, onClose }: { entry: HistoryEntry; onClose: () => void }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(entry.result.prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderPrompt = (text: string) =>
    text.split("\n").map((line, i) => {
      if (line.startsWith("###"))
        return (
          <div key={i} style={{ color: "var(--mint)", fontWeight: 700, fontSize: "11px", letterSpacing: "0.06em", textTransform: "uppercase", marginTop: i > 0 ? 18 : 0, marginBottom: 4 }}>
            {line.replace("###", "").trim()}
          </div>
        );
      if (line === "") return <div key={i} style={{ height: 4 }} />;
      return (
        <div key={i} style={{ color: "var(--text-muted)", fontSize: "13px", lineHeight: 1.8 }}>
          {line}
        </div>
      );
    });

  return (
    <div
      onClick={onClose}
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
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: 640,
          width: "100%",
          maxHeight: "85vh",
          overflow: "auto",
          padding: "32px",
          animation: "fadeInUp 0.3s ease",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
          <div>
            <h3 style={{ fontSize: "17px", fontWeight: 700, marginBottom: 4 }}>{entry.task}</h3>
            <p style={{ fontSize: "12px", color: "var(--text-dim)" }}>
              {new Date(entry.createdAt).toLocaleString("cs-CZ")}
            </p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={handleCopy}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "7px 14px",
                borderRadius: "8px",
                background: copied ? "rgba(0,255,178,0.1)" : "rgba(255,255,255,0.05)",
                border: `1px solid ${copied ? "rgba(0,255,178,0.35)" : "rgba(255,255,255,0.08)"}`,
                color: copied ? "var(--mint)" : "var(--text-muted)",
                cursor: "pointer",
                fontSize: "13px",
                fontWeight: 600,
                fontFamily: "inherit",
                transition: "all 0.2s",
              }}
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? "Zkopírováno!" : "Kopírovat"}
            </button>
            <button
              onClick={onClose}
              style={{
                padding: "7px 14px",
                borderRadius: "8px",
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(95,95,113,0.25)",
                color: "var(--text-muted)",
                cursor: "pointer",
                fontSize: "13px",
                fontFamily: "inherit",
              }}
            >
              Zavřít
            </button>
          </div>
        </div>

        {/* Odznak modelu */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "5px 12px",
            borderRadius: "100px",
            background: `${modelColors[entry.result.model] || "var(--mint)"}15`,
            border: `1px solid ${modelColors[entry.result.model] || "var(--mint)"}28`,
            marginBottom: 20,
          }}
        >
          <Zap size={12} color={modelColors[entry.result.model] || "var(--mint)"} />
          <span style={{ fontSize: "12px", fontWeight: 700, color: modelColors[entry.result.model] || "var(--mint)" }}>
            {entry.result.model}
          </span>
          <span style={{ fontSize: "11px", color: "var(--text-dim)" }}>— {entry.result.modelReason}</span>
        </div>

        {/* Prompt */}
        <div
          style={{
            background: "rgba(0,255,178,0.03)",
            border: "1px solid rgba(0,255,178,0.1)",
            borderRadius: "12px",
            padding: "20px",
            marginBottom: 20,
            fontFamily: "var(--font-geist-mono, monospace)",
          }}
        >
          {renderPrompt(entry.result.prompt)}
        </div>

        {/* Vylepšení */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 8 }}>
          {entry.result.improvements.map((imp) => (
            <div key={imp} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
              <Check size={13} color="var(--mint)" style={{ flexShrink: 0, marginTop: 2 }} />
              <span style={{ fontSize: "12px", color: "var(--text-dim)", lineHeight: 1.5 }}>{imp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Stránka ─── */
export default function HistoryPage() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<HistoryEntry | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    const data = localStorage.getItem(HISTORY_KEY);
    if (data) setEntries(JSON.parse(data));
  }, []);

  const filtered = entries.filter((e) =>
    e.task.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (id: string) => {
    const updated = entries.filter((e) => e.id !== id);
    setEntries(updated);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  };

  const handleClearAll = () => {
    setEntries([]);
    localStorage.removeItem(HISTORY_KEY);
  };

  const handleCopy = (entry: HistoryEntry) => {
    navigator.clipboard.writeText(entry.result.prompt);
    setCopied(entry.id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <>
      {/* Pozadí */}
      <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
        <div style={{ position: "absolute", width: 400, height: 400, top: "-10%", right: "-5%", borderRadius: "50%", background: "radial-gradient(circle, rgba(0,255,178,0.1) 0%, transparent 70%)", filter: "blur(60px)" }} />
        <div style={{ position: "absolute", width: 300, height: 300, bottom: "10%", left: "10%", borderRadius: "50%", background: "radial-gradient(circle, rgba(220,31,255,0.06) 0%, transparent 70%)", filter: "blur(60px)" }} />
      </div>

      {selected && <PromptModal entry={selected} onClose={() => setSelected(null)} />}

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
          padding: "0 24px",
          background: "rgba(8,7,14,0.88)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(95,95,113,0.18)",
          zIndex: 50,
          gap: 12,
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
        <ChevronRight size={14} color="var(--text-dim)" />
        <span style={{ fontSize: "14px", color: "var(--text-muted)", fontWeight: 500 }}>Historie</span>
        <div style={{ marginLeft: "auto" }}>
          <Link href="/build" className="btn-primary" style={{ padding: "7px 18px", fontSize: "13px" }}>
            Nový prompt
          </Link>
        </div>
      </div>

      {/* Obsah */}
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "80px 24px 60px", position: "relative", zIndex: 1 }}>
        {/* Záhlaví */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <h1 style={{ fontSize: "clamp(26px, 4vw, 38px)", fontWeight: 900, letterSpacing: "-0.02em" }}>
              Historie <span className="gradient-text-mint">promptů</span>
            </h1>
            {entries.length > 0 && (
              <div
                style={{
                  padding: "4px 10px",
                  borderRadius: "100px",
                  background: "rgba(0,255,178,0.1)",
                  border: "1px solid rgba(0,255,178,0.2)",
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "var(--mint)",
                }}
              >
                {entries.length}
              </div>
            )}
          </div>
          <p style={{ fontSize: "14px", color: "var(--text-dim)" }}>
            Prohlížej a spravuj své dříve vygenerované prompty
          </p>
        </div>

        {entries.length === 0 ? (
          <div className="glass" style={{ padding: "64px 32px", textAlign: "center", animation: "fadeInUp 0.5s ease" }}>
            <History size={40} color="var(--text-dim)" style={{ margin: "0 auto 16px" }} />
            <h3 style={{ fontSize: "20px", fontWeight: 700, marginBottom: 10 }}>Zatím žádné prompty</h3>
            <p style={{ fontSize: "14px", color: "var(--text-dim)", marginBottom: 28 }}>
              Tvoje vygenerované prompty se zobrazí zde
            </p>
            <Link href="/build" className="btn-primary" style={{ fontSize: "14px" }}>
              <Sparkles size={15} />
              Vytvoř svůj první prompt
            </Link>
          </div>
        ) : (
          <>
            {/* Vyhledávání + Smazat vše */}
            <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 200, position: "relative" }}>
                <Search
                  size={15}
                  color="var(--text-dim)"
                  style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" }}
                />
                <input
                  type="text"
                  placeholder="Hledat prompty…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 14px 10px 40px",
                    background: "rgba(23,23,29,0.9)",
                    border: "1px solid rgba(95,95,113,0.28)",
                    borderRadius: "10px",
                    color: "var(--text)",
                    fontSize: "14px",
                    outline: "none",
                    fontFamily: "inherit",
                    transition: "border-color 0.2s",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "rgba(0,255,178,0.35)")}
                  onBlur={(e) => (e.target.style.borderColor = "rgba(95,95,113,0.28)")}
                />
              </div>
              <button
                onClick={handleClearAll}
                className="btn-secondary"
                style={{ padding: "10px 18px", fontSize: "13px", color: "#f87171", borderColor: "rgba(248,113,113,0.2)" }}
                onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(248,113,113,0.06)")}
                onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.03)")}
              >
                <Trash2 size={14} />
                Smazat vše
              </button>
            </div>

            {/* Seznam */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {filtered.map((entry, i) => (
                <div
                  key={entry.id}
                  className="glass glass-hover"
                  style={{ padding: "20px 24px", animation: `fadeInUp 0.4s ease ${i * 0.05}s both` }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3
                        style={{
                          fontSize: "15px",
                          fontWeight: 700,
                          marginBottom: 6,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {entry.task}
                      </h3>
                      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                          <Clock size={11} color="var(--text-dim)" />
                          <span style={{ fontSize: "12px", color: "var(--text-dim)" }}>
                            {new Date(entry.createdAt).toLocaleString("cs-CZ")}
                          </span>
                        </div>
                        <div
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            padding: "2px 9px",
                            borderRadius: "100px",
                            background: `${modelColors[entry.result.model] || "var(--mint)"}15`,
                            border: `1px solid ${modelColors[entry.result.model] || "var(--mint)"}25`,
                          }}
                        >
                          <span style={{ fontSize: "11px", fontWeight: 700, color: modelColors[entry.result.model] || "var(--mint)" }}>
                            {entry.result.model}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                      <button
                        onClick={() => setSelected(entry)}
                        className="btn-secondary"
                        style={{ padding: "7px 14px", fontSize: "12px" }}
                      >
                        Zobrazit
                      </button>
                      <button
                        onClick={() => handleCopy(entry)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 5,
                          padding: "7px 14px",
                          borderRadius: "8px",
                          background: "rgba(255,255,255,0.04)",
                          border: "1px solid rgba(95,95,113,0.25)",
                          color: "var(--text-muted)",
                          cursor: "pointer",
                          fontSize: "12px",
                          fontFamily: "inherit",
                          transition: "all 0.2s",
                        }}
                      >
                        {copied === entry.id ? <Check size={13} color="var(--mint)" /> : <Copy size={13} />}
                        {copied === entry.id ? "Zkopírováno!" : "Kopírovat"}
                      </button>
                      <button
                        onClick={() => handleDelete(entry.id)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          padding: "7px 10px",
                          borderRadius: "8px",
                          background: "rgba(255,255,255,0.03)",
                          border: "1px solid rgba(95,95,113,0.2)",
                          color: "var(--text-dim)",
                          cursor: "pointer",
                          fontFamily: "inherit",
                          transition: "all 0.2s",
                        }}
                        onMouseEnter={(e) => {
                          (e.currentTarget as HTMLElement).style.color = "#f87171";
                          (e.currentTarget as HTMLElement).style.borderColor = "rgba(248,113,113,0.2)";
                        }}
                        onMouseLeave={(e) => {
                          (e.currentTarget as HTMLElement).style.color = "var(--text-dim)";
                          (e.currentTarget as HTMLElement).style.borderColor = "rgba(95,95,113,0.2)";
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {filtered.length === 0 && search && (
                <div style={{ textAlign: "center", padding: "40px", color: "var(--text-dim)", fontSize: "14px" }}>
                  Žádné prompty neodpovídají &quot;{search}&quot;
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
