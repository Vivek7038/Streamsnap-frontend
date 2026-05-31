import Link from "next/link";
import { ArrowLeft, Zap, BookOpen, ImageIcon, Share2 } from "lucide-react";
import { URLInput } from "@/components/URLInput";
import { CustomizePanel } from "@/components/CustomizePanel";

const FEATURE_CARDS = [
  {
    icon: <BookOpen size={15} />,
    accent: "#6EE7B7",
    text: "Timestamped chapters & SEO description, ready to paste.",
  },
  {
    icon: <ImageIcon size={15} />,
    accent: "#FBB024",
    text: "Best thumbnail moment + clip suggestions, no scrubbing.",
  },
  {
    icon: <Share2 size={15} />,
    accent: "#60A5FA",
    text: "One-click social posts for X, LinkedIn & YouTube.",
  },
];

export function AppIdleView() {
  return (
    <main
      className="relative flex flex-1 flex-col items-center justify-center min-h-screen overflow-hidden"
      style={{ background: "#080808" }}
    >
      {/* Grid texture */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Radial orb glow */}
      <div
        className="absolute pointer-events-none"
        aria-hidden="true"
        style={{
          bottom: 0,
          left: "50%",
          transform: "translateX(-50%)",
          width: 800,
          height: 550,
          background:
            "radial-gradient(ellipse at center, rgba(139,92,246,0.18) 0%, rgba(99,102,241,0.09) 40%, transparent 70%)",
          filter: "blur(60px)",
        }}
      />
      <div
        className="absolute top-0 right-[10%] pointer-events-none"
        aria-hidden="true"
        style={{
          width: 350,
          height: 300,
          background:
            "radial-gradient(ellipse, rgba(99,102,241,0.1) 0%, transparent 70%)",
          filter: "blur(80px)",
        }}
      />

      {/* Back link */}
      <div className="absolute top-5 left-6 z-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-[#71717a] hover:text-white/70 transition-colors duration-200"
        >
          <ArrowLeft size={13} />
          Back to home
        </Link>
      </div>

      {/* Main content */}
      <div className="relative z-10 w-full max-w-[640px] mx-auto px-6 py-12 text-center">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8 card-slide-in">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, #8B5CF6, #6366F1)",
              boxShadow: "0 0 20px rgba(139,92,246,0.4)",
            }}
          >
            <Zap size={16} color="white" />
          </div>
          <span className="text-base font-bold tracking-tight text-white/90">
            Streamsnap
          </span>
        </div>

        {/* Heading */}
        <h1
          className="text-3xl font-bold tracking-tight mb-3 leading-tight card-slide-in"
          style={{ animationDelay: "80ms" }}
        >
          <span className="text-white/90">Paste your stream URL.{" "}</span>
          <span
            style={{
              background: "linear-gradient(135deg, #c4b5fd 0%, #818cf8 50%, #6ee7f7 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Get everything to publish.
          </span>
        </h1>

        <p
          className="text-sm text-[#a1a1aa] mb-8 max-w-md mx-auto leading-relaxed card-slide-in"
          style={{ animationDelay: "160ms" }}
        >
          Chapters, description, titles, thumbnail moment, pinned comment, clips &amp; social
          — in ~30 seconds.
        </p>

        {/* Input */}
        <div
          className="text-left card-slide-in"
          style={{ animationDelay: "240ms" }}
        >
          <URLInput />
          <CustomizePanel />
        </div>

        {/* Feature mini-cards */}
        <div
          className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3 card-slide-in"
          style={{ animationDelay: "360ms" }}
        >
          {FEATURE_CARDS.map((item, i) => (
            <div
              key={i}
              className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-4 text-left hover:border-white/20 transition-colors duration-200"
            >
              <div className="mb-2" style={{ color: item.accent }}>
                {item.icon}
              </div>
              <p className="text-xs text-[#a1a1aa] leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
