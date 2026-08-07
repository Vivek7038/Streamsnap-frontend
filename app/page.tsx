"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Zap,
  Link2,
  Sparkles,
  ArrowRight,
  Clock,
  Route,
  SlidersHorizontal,
  Copy,
  LayoutGrid,
  ListOrdered,
  Share2,
  Image as ImageIcon,
  Type,
  FileText,
  BookOpen,
  Scissors,
  Pin,
  ArrowLeftRight,
  Users,
  HelpCircle,
  ChevronDown,
  Frown,
  XCircle,
  CheckCircle2,
  X,
  Play,
  PlayCircle,
} from "lucide-react";
import { useStreamsnap } from "@/store/useStreamsnap";
import styles from "./landing.module.css";

const HOW_IT_WORKS_YT_URL = "https://youtu.be/4ElhYqyM5ys";
const DEMO_STREAM_LINK = "https://www.youtube.com/live/hS1YqcewH0c?si=sLmvQCOu9ItwyIKJ";

// ─── YouTube URL validation ───────────────────────────────────────────────────
function isValidYouTubeUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return false;
  }
  const { hostname, pathname, searchParams } = parsed;
  if (hostname === "youtu.be") return pathname.length > 1;
  if (
    hostname === "youtube.com" ||
    hostname === "www.youtube.com" ||
    hostname === "m.youtube.com"
  ) {
    if (searchParams.get("v")) return true;
    if (pathname.startsWith("/live/") && pathname.length > "/live/".length) return true;
  }
  return false;
}

// ─── FAQ data ─────────────────────────────────────────────────────────────
const FAQS = [
  {
    q: "Does Streamsnap require a YouTube login?",
    a: "No. Streamsnap works from a public YouTube live stream URL and does not require login or channel connection. Just paste the URL and go.",
  },
  {
    q: "Does it post to my social accounts automatically?",
    a: "No. Streamsnap prepares the text and opens prefilled share flows where possible. You always stay in control of what gets posted.",
  },
  {
    q: "What if captions are not available on the video?",
    a: "YouTube sometimes takes 5–15 minutes after a stream ends to generate captions. If captions aren't available yet, Streamsnap will let you know to try again shortly.",
  },
  {
    q: "Does Streamsnap create actual video clips?",
    a: "Not yet — it suggests clip timestamps and titles so you know exactly what to clip in YouTube Studio, CapCut, or another editor.",
  },
  {
    q: "Is my data saved or stored?",
    a: "Streamsnap is stateless — no accounts, no database, no saved history. Preferences are stored only in your local browser storage and never leave your device.",
  },
  {
    q: "Does it work on active live streams?",
    a: "Streamsnap is designed for public live streams or recently ended replays. Processing an active live stream in real-time is not currently supported.",
  },
];

export default function LandingPage() {
  const router = useRouter();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [openFaqs, setOpenFaqs] = useState<Set<number>>(new Set([0]));

  // ── Hero URL input state ──────────────────────────────────────────────────
  const [heroUrl, setHeroUrl] = useState("");
  const [heroError, setHeroError] = useState<string | null>(null);
  const [customizeOpen, setCustomizeOpen] = useState(false);

  const setStreamUrl = useStreamsnap((s) => s.setStreamUrl);
  const reset = useStreamsnap((s) => s.reset);
  const preferences = useStreamsnap((s) => s.preferences);
  const setPreferences = useStreamsnap((s) => s.setPreferences);
  const resetPreferences = useStreamsnap((s) => s.resetPreferences);

  function handleHeroSubmit(e: React.FormEvent) {
    e.preventDefault();
    setHeroError(null);

    if (!isValidYouTubeUrl(heroUrl)) {
      setHeroError("Please enter a valid YouTube URL (youtu.be, youtube.com/watch, or youtube.com/live).");
      return;
    }

    // Reset any previous run, save the URL, then navigate.
    reset();
    setStreamUrl(heroUrl.trim());

    // Serialize current preferences into query params so /app can preset state
    const { tone, audience, enabledFeatures } = preferences;
    const enabledKeys = (Object.entries(enabledFeatures) as [string, boolean][])
      .filter(([, v]) => v)
      .map(([k]) => k)
      .join(",");
    const params = new URLSearchParams({ tone, audience });
    if (enabledKeys) params.set("features", enabledKeys);

    router.push(`/app?${params.toString()}`);
  }

  function handleUseDemoLink() {
    setHeroUrl(DEMO_STREAM_LINK);
    setHeroError(null);
    router.push("/demo");
  }

  const toggleFaq = (i: number) => {
    setOpenFaqs((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  // Scroll reveal + mouse tracking
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    // Intersection Observer for scroll reveal
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(styles.revealed);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
    );

    wrapper.querySelectorAll("[data-reveal]").forEach((el) => observer.observe(el));

    // Mouse-tracking radial glow for feature cards
    const cards = wrapper.querySelectorAll("[data-mouse-track]");
    const handlers = new Map<Element, EventListener>();

    cards.forEach((card) => {
      const handler = (e: Event) => {
        const me = e as MouseEvent;
        const el = card as HTMLElement;
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--mouse-x", ((me.clientX - rect.left) / rect.width) * 100 + "%");
        el.style.setProperty("--mouse-y", ((me.clientY - rect.top) / rect.height) * 100 + "%");
      };
      handlers.set(card, handler);
      card.addEventListener("mousemove", handler);
    });

    return () => {
      observer.disconnect();
      handlers.forEach((handler, card) => card.removeEventListener("mousemove", handler));
    };
  }, []);

  return (
    <div className={styles.wrapper} ref={wrapperRef}>
      {/* Noise overlay */}
      <div className={styles.noiseOverlay} aria-hidden="true" />

      {/* ── NAVBAR ───────────────────────────────────────────────────────── */}
      <nav className={styles.navbar}>
        <div className={styles.navInner}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: "linear-gradient(135deg,#8B5CF6,#6366F1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Zap size={14} color="white" />
            </div>
            <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: "-0.02em", color: "var(--lp-text)" }}>Streamsnap</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
            <a href="#features" className={styles.navLink} style={{ fontSize: 13, color: "var(--lp-muted)", textDecoration: "none", fontWeight: 450 }}>Features</a>
            <a href={HOW_IT_WORKS_YT_URL} target="_blank" rel="noopener noreferrer" className={styles.navLink} style={{ fontSize: 13, color: "var(--lp-muted)", textDecoration: "none", fontWeight: 450 }}>How it works</a>
            <a href="#faq" className={styles.navLink} style={{ fontSize: 13, color: "var(--lp-muted)", textDecoration: "none", fontWeight: 450 }}>FAQ</a>
            <Link href="/app" className={styles.ctaPrimary} style={{ padding: "9px 18px", fontSize: 13, borderRadius: 8 }}>
              Try free <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </nav>

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section
        className={`${styles.gridBg} ${styles.heroSection}`}
        style={{ position: "relative", overflow: "hidden", textAlign: "center" }}
      >
        <div className={styles.heroOrb} aria-hidden="true" />
        <div className={styles.heroOrb2} aria-hidden="true" />

        {/* Ambient video bg */}
        <video
          src="https://videos.pexels.com/video-files/36702175/15557113_640_360_30fps.mp4"
          poster="https://images.pexels.com/videos/36702175/pexels-photo-36702175.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=630&w=1200"
          autoPlay muted loop playsInline preload="metadata"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.045, filter: "blur(2px) saturate(2)", pointerEvents: "none", zIndex: 0 }}
          aria-hidden="true"
        />

        <div className={styles.heroContent} style={{ position: "relative", zIndex: 2, maxWidth: 860, margin: "0 auto" }}>
          {/* Badge */}
          <div>
            <span className={styles.badge}>
              <Sparkles size={11} />
              Zero login · No setup · Works from one URL
            </span>
          </div>

          {/* Headline */}
          <h1 style={{ fontSize: "clamp(44px,6vw,80px)", fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.05, color: "var(--lp-text)", marginBottom: 24, marginTop: 24 }}>
            Turn your stream into a<br />
            <span className={styles.gradientText}>publish-ready content pack.</span>
          </h1>

          {/* Subheadline */}
          <p style={{ fontSize: "clamp(17px,1.5vw,20px)", color: "var(--lp-muted2)", maxWidth: 580, margin: "0 auto 44px", lineHeight: 1.65, fontWeight: 400 }}>
            Paste a YouTube live stream URL and get chapters, titles, descriptions, pinned comments,
            thumbnail moments, clip ideas, and social posts — in ~30 seconds.
          </p>

          {/* URL input + customize wrap */}
          <div className={styles.heroFormArea}>
            <form onSubmit={handleHeroSubmit} style={{ marginBottom: 0, width: "100%", maxWidth: 540 }}>
              <div className={styles.heroInputWrap} style={{ marginBottom: 0 }}>
                <Link2 size={16} color="var(--lp-muted)" style={{ marginRight: 10, flexShrink: 0 }} />
                <input
                  className={styles.heroInput}
                  type="text"
                  value={heroUrl}
                  onChange={(e) => { setHeroUrl(e.target.value); setHeroError(null); }}
                  placeholder="Paste your YouTube stream URL…"
                  autoComplete="off"
                />
                <button type="submit" className={styles.heroInputBtn}>
                  Generate pack →
                </button>
              </div>
              {heroError && (
                <p style={{ fontSize: 12, color: "#f87171", marginTop: 8, textAlign: "center" }}>
                  {heroError}
                </p>
              )}
            </form>

            <p style={{ fontSize: 12, color: "var(--lp-muted)", marginTop: 10, alignSelf: "flex-start", maxWidth: 540, width: "100%" }}>
              youtube.com/watch?v=… · youtu.be/… · youtube.com/live/…
            </p>

            {/* Use demo stream link */}
            <button
              type="button"
              onClick={handleUseDemoLink}
              className={styles.demoLinkBtn}
            >
              <PlayCircle size={13} />
              Use demo stream link
            </button>

            {/* Customize Output accordion */}
            <div className={styles.customizeWrap}>
              <button
                type="button"
                className={styles.customizeToggle}
                onClick={() => setCustomizeOpen((o) => !o)}
                aria-expanded={customizeOpen}
              >
                <SlidersHorizontal size={12} />
                Customize Output
                <ChevronDown
                  size={12}
                  className={`${styles.customizeChevron} ${customizeOpen ? styles.customizeChevronOpen : ""}`}
                />
              </button>

              {customizeOpen && (
                <div className={styles.customizePanelBody}>
                  {/* Tone */}
                  <div>
                    <p className={styles.cpLabel}>Tone</p>
                    <div className={styles.cpPillGroup}>
                      {(["professional", "casual", "hype", "educational"] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          className={`${styles.cpPill} ${preferences.tone === t ? styles.cpPillActive : ""}`}
                          onClick={() => setPreferences({ tone: t })}
                        >
                          {t.charAt(0).toUpperCase() + t.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Audience */}
                  <div>
                    <p className={styles.cpLabel}>Audience</p>
                    <div className={styles.cpPillGroup}>
                      {(["developers", "gamers", "creators", "business", "general"] as const).map((a) => (
                        <button
                          key={a}
                          type="button"
                          className={`${styles.cpPill} ${preferences.audience === a ? styles.cpPillActive : ""}`}
                          onClick={() => setPreferences({ audience: a })}
                        >
                          {a.charAt(0).toUpperCase() + a.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Outputs */}
                  <div>
                    <p className={styles.cpLabel}>Outputs</p>
                    <div className={styles.cpFeatureGrid}>
                      {([
                        { key: "summary", label: "Summary" },
                        { key: "titles", label: "Titles" },
                        { key: "chapters", label: "Chapters" },
                        { key: "description", label: "Description" },
                        { key: "pinnedComment", label: "Pinned Comment" },
                        { key: "thumbnail", label: "Thumbnail" },
                        { key: "clips", label: "Clips" },
                        { key: "social", label: "Social" },
                      ] as { key: keyof typeof preferences.enabledFeatures; label: string }[]).map(({ key, label }) => (
                        <label key={key} className={styles.cpFeatureLabel}>
                          <input
                            type="checkbox"
                            className={styles.cpCheckbox}
                            checked={preferences.enabledFeatures[key]}
                            onChange={(e) =>
                              setPreferences({
                                enabledFeatures: {
                                  ...preferences.enabledFeatures,
                                  [key]: e.target.checked,
                                },
                              })
                            }
                          />
                          {label}
                        </label>
                      ))}
                    </div>
                  </div>

                  <button type="button" className={styles.cpResetBtn} onClick={resetPreferences}>
                    Reset to defaults
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Stats strip */}
          <div className={styles.statsStrip} style={{ display: "flex", alignItems: "center", justifyContent: "center", marginTop: 56, paddingTop: 40, borderTop: "1px solid var(--lp-border)", flexWrap: "wrap" }}>
            {[
              { val: "~30s", label: "Generation time" },
              { val: "8", label: "Output cards" },
              { val: "45min", label: "Saved per stream" },
              { val: "0", label: "Logins required" },
            ].map((stat, i) => (
              <div key={stat.label} style={{ display: "contents" }}>
                {i > 0 && <div className={styles.statDivider} style={{ width: 1, height: 36, background: "var(--lp-border)", flexShrink: 0 }} />}
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 28, fontWeight: 800, color: "var(--lp-text)", letterSpacing: "-0.04em" }}>{stat.val}</div>
                  <div style={{ fontSize: 12, color: "var(--lp-muted)", marginTop: 2 }}>{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PROBLEM SECTION ─────────────────────────────────────────────── */}
      <section className={styles.sectionPad} style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div data-reveal className={styles.reveal} style={{ textAlign: "center", marginBottom: 60 }}>
          <div className={styles.sectionLabel}>
            <Clock size={12} />
            The Problem
          </div>
          <h2 style={{ fontSize: "clamp(32px,4vw,52px)", fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.1, marginBottom: 16 }}>
            Your stream is over.<br />The admin work is not.
          </h2>
          <p style={{ color: "var(--lp-muted2)", fontSize: 16, maxWidth: 500, margin: "0 auto" }}>
            Every stream leaves a pile of post-production tasks. Most creators skip them or delay publishing.
          </p>
        </div>

        <div className={styles.twoColGrid} style={{ display: "grid", gap: 24, alignItems: "start" }}>
          {/* Timeline */}
          <div data-reveal data-mouse-track className={`${styles.featureCard} ${styles.reveal}`} style={{ padding: 36 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--lp-text)" }}>Manual workflow</h3>
              <div style={{ background: "rgba(255,80,80,0.1)", border: "1px solid rgba(255,80,80,0.2)", borderRadius: 8, padding: "6px 12px", fontSize: 13, fontWeight: 600, color: "#f87171" }}>45–60 min</div>
            </div>
            {[
              { task: "Writing chapters", w: 160, time: "20–30 min" },
              { task: "SEO description", w: 150, time: "20–30 min" },
              { task: "Thumbnail moment", w: 100, time: "10–15 min" },
              { task: "Finding clips", w: 110, time: "10–20 min" },
              { task: "Social posts", w: 70, time: "10 min" },
              { task: "Pinned comment", w: 50, time: "5 min" },
            ].map((row, i, arr) => (
              <div key={row.task} className={styles.timelineTask} style={i === arr.length - 1 ? { borderBottom: "none" } : {}}>
                <div className={styles.timelineTaskLabel} style={{ fontSize: 13, color: "var(--lp-muted2)", flexShrink: 0 }}>{row.task}</div>
                <div className={styles.timelineBar} style={{ width: row.w, maxWidth: "34%" }} />
                <div style={{ fontSize: 12, color: "#f87171", marginLeft: "auto", flexShrink: 0 }}>{row.time}</div>
              </div>
            ))}
            <div style={{ marginTop: 28, padding: 16, background: "rgba(255,80,80,0.05)", border: "1px solid rgba(255,80,80,0.1)", borderRadius: 10, display: "flex", alignItems: "center", gap: 12 }}>
              <Frown size={22} color="#f87171" style={{ flexShrink: 0 }} />
              <p style={{ fontSize: 13, color: "var(--lp-muted2)", lineHeight: 1.5 }}>
                Most creators either delay publishing, skip important details, or burn out from repeating this every single stream.
              </p>
            </div>
          </div>

          {/* Right column */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div data-reveal className={styles.reveal} style={{ borderRadius: 16, overflow: "hidden", height: 220, position: "relative", border: "1px solid var(--lp-border)" }}>
              <Image
                src="https://images.pexels.com/photos/1188751/pexels-photo-1188751.jpeg?auto=compress&cs=tinysrgb&w=800&q=80&fit=crop"
                alt="Video editing timeline by Alex Fu on Pexels"
                fill
                style={{ objectFit: "cover", opacity: 0.65, filter: "saturate(0.5)" }}
              />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 30%, #080808 100%)" }} />
              <div style={{ position: "absolute", bottom: 20, left: 20 }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: "#f87171", letterSpacing: "-0.04em" }}>45+ min</div>
                <div style={{ fontSize: 12, color: "var(--lp-muted2)" }}>of manual work per stream</div>
              </div>
            </div>

            <div data-reveal data-mouse-track className={`${styles.featureCard} ${styles.reveal}`} style={{ padding: 24 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, color: "var(--lp-text)", marginBottom: 16 }}>Sound familiar?</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[
                  "Skipping chapters because it takes too long",
                  "Publishing replays days later with weak descriptions",
                  "Never finding time to clip or post to social",
                  "Losing momentum right after your best streams",
                ].map((text) => (
                  <div key={text} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                    <X size={14} color="#f87171" style={{ marginTop: 2, flexShrink: 0 }} />
                    <span style={{ fontSize: 13, color: "var(--lp-muted2)" }}>{text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div data-reveal className={styles.reveal} style={{ background: "rgba(139,92,246,0.06)", border: "1px solid rgba(139,92,246,0.2)", borderRadius: 14, padding: 20, display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: "linear-gradient(135deg,#8B5CF6,#6366F1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Zap size={20} color="white" />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "var(--lp-text)", marginBottom: 4 }}>Streamsnap does it in ~30 seconds.</div>
                <div style={{ fontSize: 13, color: "var(--lp-muted2)" }}>One URL. Paste. Copy. Done.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ────────────────────────────────────────────────── */}
      <section id="how-it-works" className={styles.sectionPad} style={{ background: "rgba(255,255,255,0.015)", borderTop: "1px solid var(--lp-border)", borderBottom: "1px solid var(--lp-border)" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div data-reveal className={styles.reveal} style={{ textAlign: "center", marginBottom: 64 }}>
            <div className={styles.sectionLabel}>
              <Route size={12} />
              How it works
            </div>
            <h2 style={{ fontSize: "clamp(32px,4vw,52px)", fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.1, marginBottom: 16 }}>
              From stream to content pack<br /><span className={styles.gradientText}>in three steps.</span>
            </h2>
          </div>

          <div className={styles.threeColGrid} style={{ display: "grid", gap: 24, position: "relative" }}>
            {/* Connecting lines — z-index 0 so cards render above them; hidden when stacked on mobile */}
            <div className={styles.stepConnector} style={{ position: "absolute", top: 52, left: "calc(33.33% - 16px)", width: "calc(33.33% + 32px)", height: 1, background: "linear-gradient(90deg,rgba(139,92,246,0.45),rgba(99,102,241,0.45))", pointerEvents: "none", zIndex: 0 }} />
            <div className={styles.stepConnector} style={{ position: "absolute", top: 52, left: "calc(66.66% - 16px)", width: "calc(33.33% + 16px)", height: 1, background: "linear-gradient(90deg,rgba(99,102,241,0.45),rgba(99,102,241,0.08))", pointerEvents: "none", zIndex: 0 }} />

            {/* Step 1 */}
            <div data-reveal data-mouse-track className={`${styles.featureCard} ${styles.reveal}`} style={{ padding: 32, background: "#0d0d12", zIndex: 1 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: "linear-gradient(135deg,#8B5CF6,#6366F1)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 24, position: "relative", zIndex: 2 }}>
                <Link2 size={18} color="white" />
              </div>
              <span className={styles.pill} style={{ marginBottom: 12 }}>Step 01</span>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--lp-text)", marginBottom: 10, letterSpacing: "-0.02em", marginTop: 12 }}>Paste your URL</h3>
              <p style={{ fontSize: 15, color: "var(--lp-muted2)", lineHeight: 1.65 }}>Drop in any public YouTube live stream URL. No login, no channel connection required.</p>
              <div style={{ marginTop: 20, background: "rgba(255,255,255,0.03)", border: "1px solid var(--lp-border)", borderRadius: 8, padding: "10px 14px", fontSize: 12, fontFamily: "monospace", color: "var(--lp-muted)", wordBreak: "break-all" }}>
                youtube.com/watch?v=<span style={{ color: "var(--lp-violet)" }}>dQw4w9WgXcQ</span>
              </div>
            </div>

            {/* Step 2 */}
            <div data-reveal data-mouse-track className={`${styles.featureCard} ${styles.reveal}`} style={{ padding: 32, background: "#0d0d12", zIndex: 1 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: "linear-gradient(135deg,#6366F1,#818CF8)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 24, position: "relative", zIndex: 2 }}>
                <SlidersHorizontal size={18} color="white" />
              </div>
              <span className={styles.pill} style={{ marginBottom: 12 }}>Step 02</span>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--lp-text)", marginBottom: 10, letterSpacing: "-0.02em", marginTop: 12 }}>Customize (optional)</h3>
              <p style={{ fontSize: 14, color: "var(--lp-muted2)", lineHeight: 1.65 }}>Choose your tone (casual, professional, hype) and audience. Or skip it — fastest path is one click.</p>
              <div style={{ marginTop: 20, display: "flex", flexWrap: "wrap", gap: 8 }}>
                {["Professional", "Casual ✓", "Hype", "Educational"].map((t) => (
                  <span key={t} className={styles.pill} style={t === "Casual ✓" ? { background: "rgba(139,92,246,0.2)", borderColor: "rgba(139,92,246,0.4)", color: "#C4B5FD" } : {}}>{t}</span>
                ))}
              </div>
            </div>

            {/* Step 3 */}
            <div data-reveal data-mouse-track className={`${styles.featureCard} ${styles.reveal}`} style={{ padding: 32, background: "#0d0d12", zIndex: 1 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: "linear-gradient(135deg,#818CF8,#6EE7B7)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 24, position: "relative", zIndex: 2 }}>
                <Copy size={18} color="white" />
              </div>
              <span className={styles.pill} style={{ marginBottom: 12 }}>Step 03</span>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--lp-text)", marginBottom: 10, letterSpacing: "-0.02em", marginTop: 12 }}>Copy your content pack</h3>
              <p style={{ fontSize: 14, color: "var(--lp-muted2)", lineHeight: 1.65 }}>Eight result cards generate in parallel. Copy each directly into YouTube Studio or your social platforms.</p>
              <div style={{ marginTop: 20, display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#4ADE80", boxShadow: "0 0 6px rgba(74,222,128,0.6)" }} />
                <span style={{ fontSize: 12, color: "#4ADE80", fontWeight: 500 }}>Content pack ready in ~30s</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURE BENTO GRID ──────────────────────────────────────────── */}
      <section id="features" className={styles.sectionPad} style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div data-reveal className={styles.reveal} style={{ textAlign: "center", marginBottom: 64 }}>
          <div className={styles.sectionLabel}>
            <LayoutGrid size={12} />
            What you get
          </div>
          <h2 style={{ fontSize: "clamp(32px,4vw,52px)", fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.1, marginBottom: 16 }}>
            Everything to publish.<br /><span className={styles.gradientText}>Nothing to write manually.</span>
          </h2>
          <p style={{ color: "var(--lp-muted2)", fontSize: 17, maxWidth: 460, margin: "0 auto" }}>
            Eight output cards generated from your live stream — all copy-ready, all formatted.
          </p>
        </div>

        <div className={styles.bentoGrid}>

          {/* 1. Chapters — 2 cols, 2 rows */}
          <div data-reveal data-mouse-track className={`${styles.featureCard} ${styles.reveal} ${styles.bentoSpan2} ${styles.bentoRowSpan2}`}
            style={{ padding: 32, background: "linear-gradient(135deg,rgba(139,92,246,0.06) 0%,rgba(8,8,8,0) 60%)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(139,92,246,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <ListOrdered size={17} color="var(--lp-violet)" />
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--lp-text)" }}>Timestamped Chapters</h3>
            </div>
            <p style={{ fontSize: 14, color: "var(--lp-muted2)", maxWidth: 400, lineHeight: 1.65, marginBottom: 20 }}>
              YouTube-ready chapter list. Paste straight into your description and make your replay easy to navigate.
            </p>
            <div className={styles.bentoScanContainer}
              style={{ background: "rgba(139,92,246,0.04)", border: "1px solid rgba(139,92,246,0.12)", borderRadius: 12, padding: "18px 22px", minHeight: 165 }}>
              <div className={styles.bentoScanLine} />
              {[
                { time: "00:00", label: "Intro & what we're building today" },
                { time: "04:32", label: "Project setup & dependencies" },
                { time: "18:44", label: "Building the core feature" },
                { time: "42:10", label: "Debugging live on stream" },
                { time: "1:04:22", label: "First real user signs up 🎉" },
              ].map((ch, i) => (
                <div key={ch.time} className={styles.streamLine}
                  style={{ animationDelay: `${i * 0.35}s`, fontFamily: "monospace", fontSize: 13, marginBottom: 11, display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ color: "var(--lp-violet)", width: 54, flexShrink: 0, fontWeight: 700 }}>{ch.time}</span>
                  <span style={{ color: "var(--lp-muted2)" }}>{ch.label}</span>
                </div>
              ))}
              <span className={styles.bentoCursor} />
            </div>
          </div>

          {/* 2. Title Suggestions */}
          <div data-reveal data-mouse-track className={`${styles.featureCard} ${styles.reveal}`} style={{ padding: 28 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(74,222,128,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Type size={16} color="#4ADE80" />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--lp-text)" }}>Title Suggestions</h3>
            </div>
            <p style={{ fontSize: 13, color: "var(--lp-muted2)", lineHeight: 1.6, marginBottom: 14 }}>
              Multiple YouTube-optimized title ideas. Curiosity-driven, under 60 chars.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {["I Built a Full SaaS in One Stream", "Zero to Production in 2 Hours"].map((title, i) => (
                <div key={title} className={styles.streamLine}
                  style={{ animationDelay: `${i * 0.4 + 0.2}s`, background: "rgba(74,222,128,0.04)", border: "1px solid rgba(74,222,128,0.1)", borderRadius: 8, padding: "8px 12px", fontSize: 12, color: "var(--lp-muted2)" }}>
                  {title}
                </div>
              ))}
              <div className={styles.streamLine}
                style={{ animationDelay: "1.1s", background: "rgba(74,222,128,0.08)", border: "1px solid rgba(74,222,128,0.22)", borderRadius: 8, padding: "8px 12px", fontSize: 12, color: "var(--lp-text)", display: "flex", alignItems: "center" }}>
                How We Shipped Before Stream Ended<span className={styles.bentoCursor} />
              </div>
            </div>
          </div>

          {/* 3. Thumbnail Moment */}
          <div data-reveal data-mouse-track className={`${styles.featureCard} ${styles.reveal}`} style={{ padding: 28 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(251,191,36,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <ImageIcon size={16} color="#FBB024" />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--lp-text)" }}>Thumbnail Moment</h3>
            </div>
            <p style={{ fontSize: 13, color: "var(--lp-muted2)", lineHeight: 1.6, marginBottom: 14 }}>Best timestamp + text overlay ideas. No scrubbing required.</p>
            <div style={{ position: "relative", borderRadius: 10, overflow: "hidden", background: "#0d0d1a", border: "1px solid rgba(251,176,36,0.2)", aspectRatio: "16/9" }}>
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, #0d0d1a 0%, #1a1040 50%, #0f1a30 100%)" }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div className={styles.bentoFloatItem}
                  style={{ width: 48, height: 48, borderRadius: "50%", background: "rgba(251,176,36,0.12)", border: "2px solid rgba(251,176,36,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Play size={20} color="#FBB024" fill="#FBB024" />
                </div>
              </div>
              <div style={{ position: "absolute", bottom: 6, right: 8, background: "rgba(0,0,0,0.8)", borderRadius: 5, padding: "2px 8px", fontSize: 12, fontFamily: "monospace", fontWeight: 700, color: "#FBB024" }}>
                1:04:22
              </div>
            </div>
          </div>

          {/* 4. Stream Summary */}
          <div data-reveal data-mouse-track className={`${styles.featureCard} ${styles.reveal}`} style={{ padding: 28 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(110,231,183,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <BookOpen size={16} color="#6EE7B7" />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--lp-text)" }}>Stream Summary</h3>
            </div>
            <p style={{ fontSize: 13, color: "var(--lp-muted2)", lineHeight: 1.6, marginBottom: 14 }}>
              3–4 sentence overview. Reuse in newsletters, community posts, or archives.
            </p>
            <div className={styles.bentoScanContainer}
              style={{ background: "rgba(110,231,183,0.03)", border: "1px solid rgba(110,231,183,0.1)", borderRadius: 8, padding: "12px 14px" }}>
              <div className={styles.bentoScanLine} style={{ background: "linear-gradient(90deg, transparent, rgba(110,231,183,0.8), transparent)" }} />
              <p className={styles.streamLine} style={{ animationDelay: "0.1s", fontSize: 12, color: "var(--lp-muted2)", lineHeight: 1.75, margin: 0 }}>
                In this 2-hour build session, we shipped a complete SaaS from blank repo to production — auth, billing, database, and deploy. Every major blocker was debugged live<span className={styles.bentoCursor} />
              </p>
            </div>
          </div>

          {/* 5. SEO Description — 2 cols */}
          <div data-reveal data-mouse-track className={`${styles.featureCard} ${styles.reveal} ${styles.bentoSpan2}`}
            style={{ padding: 28, background: "linear-gradient(135deg,rgba(99,102,241,0.05) 0%,rgba(8,8,8,0) 60%)" }}>
            <div className={styles.seoDescRow} style={{ display: "flex", gap: 24, alignItems: "flex-start" }}>
              <div className={styles.seoDescSidebar} style={{ flexShrink: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(99,102,241,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <FileText size={16} color="#818CF8" />
                  </div>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--lp-text)" }}>SEO Description</h3>
                </div>
                <p style={{ fontSize: 13, color: "var(--lp-muted2)", lineHeight: 1.65 }}>
                  Complete YouTube description with hook, summary, chapters, links &amp; hashtags — ready to paste.
                </p>
              </div>
              <div className={styles.bentoScanContainer}
                style={{ flex: 1, background: "rgba(255,255,255,0.02)", border: "1px solid var(--lp-border)", borderRadius: 10, padding: "14px 16px", minHeight: 100, overflow: "hidden" }}>
                <div className={styles.bentoScanLine} style={{ background: "linear-gradient(90deg, transparent, rgba(129,140,248,0.8), transparent)" }} />
                {[
                  { text: "🔥 We built a complete SaaS app in one live stream...", color: "var(--lp-text)" },
                  { text: "⏱ Chapters: 00:00 Intro · 04:32 Setup · 14:52 Auth...", color: "var(--lp-muted2)" },
                  { text: "🔗 github.com/devcraft · discord.gg/devcraft", color: "var(--lp-muted2)" },
                  { text: "#buildinpublic #saas #nextjs #stripe", color: "#818CF8" },
                ].map((line, i) => (
                  <div key={i} className={styles.streamLine}
                    style={{ animationDelay: `${i * 0.28}s`, fontSize: 12, color: line.color, lineHeight: 1.9 }}>
                    {line.text}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 6. Social Posts */}
          <div data-reveal data-mouse-track className={`${styles.featureCard} ${styles.reveal}`} style={{ padding: 28 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(99,102,241,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Share2 size={16} color="#818CF8" />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--lp-text)" }}>Social Posts</h3>
            </div>
            <p style={{ fontSize: 13, color: "var(--lp-muted2)", lineHeight: 1.6, marginBottom: 16 }}>
              Platform-specific copy for X, LinkedIn, and YouTube Community. One-click prefill.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {[
                { label: "𝕏 / Twitter", color: "#60A5FA", bg: "rgba(96,165,250,0.07)", border: "rgba(96,165,250,0.2)" },
                { label: "LinkedIn", color: "#818CF8", bg: "rgba(129,140,248,0.07)", border: "rgba(129,140,248,0.2)" },
                { label: "YouTube Community", color: "#F87171", bg: "rgba(248,113,113,0.07)", border: "rgba(248,113,113,0.2)" },
              ].map((p, i) => (
                <div key={p.label} className={styles.streamLine}
                  style={{ animationDelay: `${i * 0.32}s`, display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", background: p.bg, border: `1px solid ${p.border}`, borderRadius: 9 }}>
                  <div className={styles.broadcastDot} style={{ background: p.color, color: p.color }}>
                    <div className={styles.broadcastRing} />
                  </div>
                  <span style={{ fontSize: 13, color: p.color, fontWeight: 500 }}>{p.label}</span>
                  <span style={{ fontSize: 11, color: "var(--lp-muted)", marginLeft: "auto" }}>Ready</span>
                </div>
              ))}
            </div>
          </div>

          {/* 7. Clip Suggestions */}
          <div data-reveal data-mouse-track className={`${styles.featureCard} ${styles.reveal}`} style={{ padding: 28 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(248,113,113,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Scissors size={16} color="#F87171" />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--lp-text)" }}>Clip Suggestions</h3>
            </div>
            <p style={{ fontSize: 13, color: "var(--lp-muted2)", lineHeight: 1.6, marginBottom: 14 }}>
              Best moments for Shorts, TikTok, Reels. Start + end timestamps with title ideas.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
              {[
                { start: "14:52", end: "18:30", w: "65%", title: "Clerk Auth Setup" },
                { start: "1:04:22", end: "1:09:45", w: "88%", title: "Stripe Webhook Fix" },
                { start: "1:55:04", end: "1:57:30", w: "42%", title: "First User Signup 🎉" },
              ].map((clip, i) => (
                <div key={i} className={styles.streamLine} style={{ animationDelay: `${i * 0.38}s` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, fontSize: 11 }}>
                    <span style={{ color: "#F87171", fontFamily: "monospace" }}>{clip.start} – {clip.end}</span>
                    <span style={{ color: "var(--lp-muted)" }}>{clip.title}</span>
                  </div>
                  <div style={{ height: 5, background: "rgba(255,255,255,0.05)", borderRadius: 3, overflow: "hidden" }}>
                    <div className={styles.bentoBar}
                      style={{ width: clip.w, background: "rgba(248,113,113,0.55)", animationDelay: `${i * 0.38 + 0.4}s`, height: "100%", borderRadius: 3 }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 8. Pinned Comment */}
          <div data-reveal data-mouse-track className={`${styles.featureCard} ${styles.reveal}`} style={{ padding: 28 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(196,181,253,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Pin size={16} color="#C4B5FD" />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--lp-text)" }}>Pinned Comment</h3>
            </div>
            <p style={{ fontSize: 13, color: "var(--lp-muted2)", lineHeight: 1.6, marginBottom: 14 }}>
              Ready-to-post pinned comment with chapters, links, and engagement prompt.
            </p>
            <div style={{ background: "rgba(196,181,253,0.04)", border: "1px solid rgba(196,181,253,0.12)", borderRadius: 10, padding: "12px 14px" }}>
              <div style={{ display: "flex", gap: 9, alignItems: "flex-start" }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg, #C4B5FD, #8B5CF6)", flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#C4B5FD", marginBottom: 5 }}>@yourchannel</div>
                  <div className={styles.streamLine} style={{ animationDelay: "0.15s", fontSize: 12, color: "var(--lp-muted2)", lineHeight: 1.75 }}>
                    📌 Full resource list:<br />
                    • 14:52 — Clerk auth setup<br />
                    • 1:04:22 — Webhook debugging<span className={styles.bentoCursor} />
                  </div>
                </div>
              </div>
              <div style={{ marginTop: 9, paddingTop: 9, borderTop: "1px solid rgba(255,255,255,0.05)", display: "flex", alignItems: "center", gap: 6 }}>
                <Pin size={10} color="var(--lp-violet)" />
                <span style={{ fontSize: 11, color: "var(--lp-violet)", fontWeight: 500 }}>Pinned by creator</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ── BEFORE / AFTER ──────────────────────────────────────────────── */}
      <section className={styles.sectionPad} style={{ background: "rgba(255,255,255,0.015)", borderTop: "1px solid var(--lp-border)", borderBottom: "1px solid var(--lp-border)" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <div data-reveal className={styles.reveal} style={{ textAlign: "center", marginBottom: 60 }}>
            <div className={styles.sectionLabel}>
              <ArrowLeftRight size={12} />
              Before vs. After
            </div>
            <h2 style={{ fontSize: "clamp(32px,4vw,52px)", fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.1 }}>
              Same stream. <span className={styles.gradientText}>Different workflow.</span>
            </h2>
          </div>

          <div className={styles.twoColGrid} style={{ display: "grid", gap: 20, alignItems: "stretch" }}>
            {/* Before */}
            <div data-reveal className={`${styles.beforeCard} ${styles.reveal}`}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(255,80,80,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Clock size={16} color="#F87171" />
                </div>
                <span style={{ fontSize: 14, fontWeight: 600, color: "#F87171" }}>Without Streamsnap</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {["Scrub through 2-hour VOD for thumbnail", "Write chapters from memory", "Guess which moments would make good clips", "Rewrite the same promo copy for every platform", "Publish the replay 2 days late, burned out"].map((t) => (
                  <div key={t} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                    <XCircle size={14} color="rgba(255,80,80,0.5)" style={{ marginTop: 2, flexShrink: 0 }} />
                    <span style={{ fontSize: 14, color: "var(--lp-muted2)" }}>{t}</span>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 28, padding: "14px 16px", borderRadius: 10, background: "rgba(255,80,80,0.05)", border: "1px solid rgba(255,80,80,0.1)" }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: "#F87171", letterSpacing: "-0.03em" }}>45–60 minutes</div>
                <div style={{ fontSize: 12, color: "var(--lp-muted)", marginTop: 2 }}>every single stream</div>
              </div>
            </div>

            {/* After */}
            <div data-reveal className={`${styles.afterCard} ${styles.reveal}`}>
              <div style={{ position: "absolute", top: -40, right: -40, width: 200, height: 200, background: "radial-gradient(circle,rgba(139,92,246,0.12),transparent 70%)", pointerEvents: "none" }} aria-hidden="true" />
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(139,92,246,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Zap size={16} color="var(--lp-violet)" />
                </div>
                <span style={{ fontSize: 14, fontWeight: 600, color: "#C4B5FD" }}>With Streamsnap</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {["Paste the YouTube URL", "AI generates 8 cards in ~30 seconds", "Copy chapters straight into YouTube Studio", "Open X/LinkedIn with post pre-filled", "Publish a polished replay in minutes"].map((t) => (
                  <div key={t} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                    <CheckCircle2 size={14} color="#4ADE80" style={{ marginTop: 2, flexShrink: 0 }} />
                    <span style={{ fontSize: 14, color: "var(--lp-muted2)" }}>{t}</span>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 28, padding: "14px 16px", borderRadius: 10, background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.2)" }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: "var(--lp-violet)", letterSpacing: "-0.03em" }}>~30 seconds</div>
                <div style={{ fontSize: 12, color: "var(--lp-muted)", marginTop: 2 }}>save 45+ minutes every stream</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── USE CASES ───────────────────────────────────────────────────── */}
      <section className={styles.sectionPad} style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div data-reveal className={styles.reveal} style={{ textAlign: "center", marginBottom: 60 }}>
          <div className={styles.sectionLabel}>
            <Users size={12} />
            Use Cases
          </div>
          <h2 style={{ fontSize: "clamp(32px,4vw,48px)", fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.1, marginBottom: 16 }}>
            Built for every kind<br /><span className={styles.gradientText}>of live creator.</span>
          </h2>
        </div>
        <div className={styles.useCaseGrid} style={{ display: "grid", gap: 14 }}>
          {[
            { emoji: "💻", title: "Live Coders", desc: "Turn build streams into searchable replays, clip the best hacking moments." },
            { emoji: "🎮", title: "Gamers", desc: "Find hype moments, craft community posts, package epic gameplay." },
            { emoji: "📚", title: "Educators", desc: "Create chapters and descriptions for long lessons without rewatching." },
            { emoji: "🎙", title: "Podcasters", desc: "Turn episodes into summaries and promotional posts instantly." },
            { emoji: "💼", title: "Business Creators", desc: "Turn webinars into LinkedIn-ready recaps and replayable archives." },
          ].map((c, i) => (
            <div key={c.title} data-reveal className={`${styles.usecaseCard} ${styles.reveal}`} style={{ transitionDelay: `${i * 0.07}s` }}>
              <div style={{ fontSize: 24, marginBottom: 12 }}>{c.emoji}</div>
              <h4 style={{ fontSize: 14, fontWeight: 700, color: "var(--lp-text)", marginBottom: 8 }}>{c.title}</h4>
              <p style={{ fontSize: 12, color: "var(--lp-muted2)", lineHeight: 1.6 }}>{c.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── FAQ ─────────────────────────────────────────────────────────── */}
      <section id="faq" className={styles.sectionPad} style={{ background: "rgba(255,255,255,0.015)", borderTop: "1px solid var(--lp-border)", borderBottom: "1px solid var(--lp-border)" }}>
        <div style={{ maxWidth: 680, margin: "0 auto" }}>
          <div data-reveal className={styles.reveal} style={{ textAlign: "center", marginBottom: 56 }}>
            <div className={styles.sectionLabel}>
              <HelpCircle size={12} />
              FAQ
            </div>
            <h2 style={{ fontSize: "clamp(28px,4vw,44px)", fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.1 }}>
              Common questions.
            </h2>
          </div>

          {FAQS.map((faq, i) => (
            <div key={i} className={`${styles.faqItem} ${openFaqs.has(i) ? styles.faqOpen : ""}`}>
              <button className={styles.faqBtn} onClick={() => toggleFaq(i)} aria-expanded={openFaqs.has(i)}>
                {faq.q}
                <ChevronDown size={16} className={styles.faqIcon} />
              </button>
              <div className={styles.faqContent}>{faq.a}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FINAL CTA ───────────────────────────────────────────────────── */}
      <section className={styles.finalCtaSection} style={{ position: "relative", overflow: "hidden", textAlign: "center" }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 700, height: 500, background: "radial-gradient(ellipse at center,rgba(139,92,246,0.2) 0%,rgba(99,102,241,0.1) 35%,transparent 70%)", filter: "blur(60px)", pointerEvents: "none" }} aria-hidden="true" />
        <div data-reveal className={styles.reveal} style={{ position: "relative", zIndex: 2, maxWidth: 620, margin: "0 auto" }}>
          <span className={styles.badge} style={{ marginBottom: 24, display: "inline-flex" }}>
            <Zap size={11} />
            Free to try · No login
          </span>
          <h2 style={{ fontSize: "clamp(36px,5vw,64px)", fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.05, marginBottom: 20, marginTop: 24 }}>
            That just saved you<br /><span className={styles.gradientText}>45 minutes.</span>
          </h2>
          <p style={{ fontSize: 17, color: "var(--lp-muted2)", marginBottom: 40, lineHeight: 1.65 }}>
            One URL. One click. Your complete post-stream content pack — ready to copy.
          </p>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/app" className={styles.ctaPrimary} style={{ fontSize: 16, padding: "16px 32px" }}>
              Generate my content pack <ArrowRight size={15} />
            </Link>
            <a href={HOW_IT_WORKS_YT_URL} target="_blank" rel="noopener noreferrer" className={styles.ctaGhost} style={{ fontSize: 16, padding: "16px 32px" }}>
              See how it works
            </a>
          </div>
          <p style={{ marginTop: 20, fontSize: 12, color: "var(--lp-muted)" }}>
            Works with youtube.com/watch, youtu.be, and youtube.com/live URLs
          </p>
        </div>
      </section>

      {/* ── FOOTER ──────────────────────────────────────────────────────── */}
      <footer style={{ borderTop: "1px solid var(--lp-border)", padding: "40px 32px" }}>
        <div className={styles.footerInner} style={{ maxWidth: 1200, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <div style={{ width: 24, height: 24, borderRadius: 6, background: "linear-gradient(135deg,#8B5CF6,#6366F1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Zap size={12} color="white" />
            </div>
            <span style={{ fontSize: 14, fontWeight: 700, letterSpacing: "-0.02em", color: "var(--lp-text)" }}>Streamsnap</span>
            <span style={{ fontSize: 12, color: "var(--lp-muted)", marginLeft: 8 }}>Turn streams into content packs.</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap", justifyContent: "center" }}>
            <a href="#features" style={{ fontSize: 13, color: "var(--lp-muted)", textDecoration: "none" }}>Features</a>
            <a href={HOW_IT_WORKS_YT_URL} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, color: "var(--lp-muted)", textDecoration: "none" }}>How it works</a>
            <a href="#faq" style={{ fontSize: 13, color: "var(--lp-muted)", textDecoration: "none" }}>FAQ</a>
            <span style={{ fontSize: 12, color: "var(--lp-muted)" }}>© 2026 Streamsnap</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
