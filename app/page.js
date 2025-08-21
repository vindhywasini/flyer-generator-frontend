"use client";
import { useRef, useState, useEffect, forwardRef } from "react";
import html2canvas from "html2canvas";

/* ---------------- BHUMIO brand ---------------- */
const BRAND = {
  name: "Bhumio",
  tagline: "Modernizing Home Buying",
  logoUrl: "/assets/brand-logo.png",
};

const TEMPLATES = [
  { value: "real-estate", label: "Real Estate" },
  { value: "event", label: "Event" },
  { value: "sale", label: "Sale / Offer" },
];

const ACCENTS = [
  { name: "Aurora", primary: "#22d3ee", secondary: "#a78bfa" },
  { name: "Sunset", primary: "#fb7185", secondary: "#f59e0b" },
  { name: "Emerald", primary: "#34d399", secondary: "#60a5fa" },
  { name: "Royal", primary: "#6366f1", secondary: "#ec4899" },
];

/* ---------------- Brand badge ---------------- */
const BrandCorner = () => (
  <div className="brand-corner">
    <img src={BRAND.logoUrl} alt={`${BRAND.name} logo`} />
    <span className="brand-corner-name">{BRAND.name}</span>
  </div>
);

/* ---------------- Templates ---------------- */
const RealEstateTemplate = forwardRef(({ s }, ref) => (
  <div ref={ref} className="flyer realestate house-bg tilt">
    <BrandCorner />
    <div className="band pill">{s.cta}</div>
    <h2 className="headline gradient-text">{s.headline}</h2>
    <h4>Highlights</h4>
    <ul className="bullets">
      {(s.bullets || []).map((b, i) => <li key={i}>{b}</li>)}
    </ul>
    <p className="location">{s.location}</p>
    <p className="closing">{s.closing}</p>
  </div>
));

const EventTemplate = forwardRef(({ s }, ref) => (
  <div ref={ref} className="flyer event tilt">
    <BrandCorner />
    <div className="band pill">{s.cta}</div>
    <h2 className="headline gradient-text">{s.headline}</h2>
    <h4>Highlights</h4>
    <div className="chips">
      {(s.bullets || []).map((b, i) => <span key={i} className="chip">{b}</span>)}
    </div>
    <p className="location">{s.location}</p>
    <p className="closing">{s.closing}</p>
  </div>
));

const SaleTemplate = forwardRef(({ s }, ref) => (
  <div ref={ref} className="flyer sale tilt">
    <BrandCorner />
    <div className="band pill">{s.cta}</div>
    <h2 className="headline gradient-text">{s.headline}</h2>
    <h4>Highlights</h4>
    <ul className="bullets">
      {(s.bullets || []).map((b, i) => <li key={i}>{b}</li>)}
    </ul>
    <p className="location">{s.location}</p>
    <p className="closing">{s.closing}</p>
  </div>
));

/* ---------------- Page ---------------- */
export default function Page() {
  const [template, setTemplate] = useState("real-estate");
  const [input, setInput] = useState("");
  const [result, setResult] = useState(""); // polished text
  const [structured, setStructured] = useState(null); // flyer data
  const [provider, setProvider] = useState("");
  const [loading, setLoading] = useState(false);
  const [accent, setAccent] = useState(0);
  const [toast, setToast] = useState("");
  const flyerRef = useRef(null);

  /* Accent theme sync */
  useEffect(() => {
    const a = ACCENTS[accent];
    const root = document.documentElement;
    root.style.setProperty("--accent", a.primary);
    root.style.setProperty("--accent-2", a.secondary);
  }, [accent]);

  /* Call API */
  async function generate() {
    if (!input.trim()) {
      alert("Please enter a few lines of notes.");
      return;
    }

    setLoading(true);
    setResult("");
    setStructured(null);
    setProvider("");

    try {
      const r = await fetch(`/api/generate?ts=${Date.now()}`, {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ template, input }),
      });

      const data = await r.json();
      if (!r.ok) throw new Error(data?.error || "Generation failed");

      if (!Array.isArray(data?.structured?.bullets)) {
        data.structured.bullets = [];
      }

      setStructured(data.structured);
      setResult(data.text || "");
      setProvider(data.provider || "gemini-1.5-flash");
    } catch (e) {
      console.error("generate failed:", e);
      alert("Failed to generate flyer. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  /* Download flyer as PNG */
  async function downloadPNG() {
    if (!flyerRef.current) return;

    // ⚡ Patch: Temporarily remove gradient text for export
    const gradientEls = flyerRef.current.querySelectorAll(".gradient-text");
    const backups = [];
    gradientEls.forEach((el) => {
      backups.push({
        el,
        bg: el.style.background,
        clip: el.style.webkitBackgroundClip,
        fill: el.style.webkitTextFillColor,
        color: el.style.color,
      });
      el.style.background = "none";
      el.style.webkitBackgroundClip = "border-box";
      el.style.webkitTextFillColor = "initial";
      el.style.color = getComputedStyle(document.documentElement).getPropertyValue("--accent");
    });

    // Render
    const canvas = await html2canvas(flyerRef.current, {
      scale: 2,
      backgroundColor: "#ffffff",
    });

    // Restore styles
    backups.forEach(({ el, bg, clip, fill, color }) => {
      el.style.background = bg;
      el.style.webkitBackgroundClip = clip;
      el.style.webkitTextFillColor = fill;
      el.style.color = color;
    });

    // Save
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = "flyer-bhumio.png";
    link.click();
  }

  /* Copy polished text */
  function copyText() {
    if (!result) return;
    navigator.clipboard
      .writeText(result)
      .then(() => {
        setToast("Copied to clipboard");
        setTimeout(() => setToast(""), 1600);
      })
      .catch(() => alert("Copy failed"));
  }

  return (
    <main className="app">
      {/* Brand bar */}
      <div className="brandbar">
        <div className="brand-left">
          <img className="brandbar-logo" src={BRAND.logoUrl} alt={`${BRAND.name} logo`} />
          <div className="brand-meta">
            <strong>{BRAND.name}</strong>
            <span>{BRAND.tagline}</span>
          </div>
        </div>
        <div className="brand-right">
          <span className="brand-tag">Real-Estate Tech & Analytics</span>
        </div>
      </div>

      <div className="card">
        <header className="hero">
          <h1 className="title">
            Ultra-Light <span className="highlight">Flyer</span> Generator
          </h1>
          <p className="subtitle">
            On-brand, printer-friendly flyers for {BRAND.name} — in seconds.
          </p>
        </header>

        {/* Theme + template picker */}
        <div className="topbar">
          <div className="template-grid">
            {TEMPLATES.map((t) => (
              <button
                key={t.value}
                onClick={() => setTemplate(t.value)}
                className={`template-card ${template === t.value ? "active" : ""}`}
                aria-pressed={template === t.value}
              >
                <span className="template-thumb" />
                <span className="template-label">{t.label}</span>
              </button>
            ))}
          </div>
          <div className="accent-picker" role="tablist" aria-label="Accent theme">
            {ACCENTS.map((a, i) => (
              <button
                key={a.name}
                role="tab"
                aria-selected={accent === i}
                onClick={() => setAccent(i)}
                className={`accent ${accent === i ? "on" : ""}`}
                style={{ background: `linear-gradient(135deg, ${a.primary}, ${a.secondary})` }}
                title={a.name}
              />
            ))}
          </div>
        </div>

        <div className="grid">
          {/* Left Panel */}
          <section className="form-section glass">
            <label>
              <span>Describe your flyer</span>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Beautiful large 3 bedroom, swimming pool, ~3400 sq ft, home for sale at Albany 12034"
              />
            </label>
            <div className="actions">
              <button onClick={generate} disabled={loading} className="btn btn-primary">
                {loading ? <span className="spinner" aria-hidden /> : "✨ Polish with AI"}
              </button>
              <button
                onClick={() => {
                  setInput("");
                  setResult("");
                  setStructured(null);
                  setProvider("");
                }}
                className="btn btn-secondary"
              >
                Reset
              </button>
              {provider ? <span className="provider">Source: {provider}</span> : null}
            </div>
            {loading && (
              <div className="progress">
                <div className="bar" />
              </div>
            )}
          </section>

          {/* Right Panel */}
          <section className="preview-section glass">
            <div className="flyer-frame glow">
              {!structured ? (
                <div className="placeholder-card">
                  <h3>Preview</h3>
                  <p>Generate to see your {BRAND.name} flyer here.</p>
                </div>
              ) : template === "real-estate" ? (
                <RealEstateTemplate ref={flyerRef} s={structured} />
              ) : template === "event" ? (
                <EventTemplate ref={flyerRef} s={structured} />
              ) : (
                <SaleTemplate ref={flyerRef} s={structured} />
              )}
            </div>

            <div className="toolbar">
              <button onClick={downloadPNG} disabled={!structured} className="btn btn-success">
                📥 Download PNG
              </button>
              <button onClick={copyText} disabled={!result} className="btn btn-dark">
                📋 Copy Polished Text
              </button>
            </div>
          </section>
        </div>
      </div>

      {toast && (
        <div role="status" aria-live="polite" className="toast">
          {toast}
        </div>
      )}
    </main>
  );
}
