"use client";

import { Share2, Heart, MessageCircle, Repeat2, BarChart3, ThumbsUp, Send } from "lucide-react";
import { ResultCard } from "@/components/ResultCard";
import { CopyButton } from "@/components/CopyButton";
import { useStreamsnap } from "@/store/useStreamsnap";
import type { SocialOutput } from "@/types";

interface SocialCardProps {
  data: SocialOutput;
  error?: string | null;
  animDelay?: number;
}

// Converts any YouTube URL to the short youtu.be/VIDEO_ID form.
function toShortYouTubeUrl(url: string): string {
  try {
    const parsed = new URL(url);
    let videoId: string | null = null;
    if (parsed.hostname === "youtu.be") {
      videoId = parsed.pathname.slice(1).split("?")[0];
    } else if (parsed.hostname.includes("youtube.com")) {
      videoId = parsed.searchParams.get("v");
      if (!videoId && parsed.pathname.startsWith("/live/")) {
        videoId = parsed.pathname.split("/live/")[1]?.split("?")[0] ?? null;
      }
    }
    if (videoId) return `https://youtu.be/${videoId}`;
  } catch {
    // fall through
  }
  return url;
}

const MAX_TWEET_TEXT = 280 - 23 - 2;

// ─── X (Twitter) post mockup ───────────────────────────────────────────────
function XPostMockup({ text, onPost }: { text: string; onPost: () => void }) {
  return (
    <div
      style={{
        background: "#000",
        border: "1px solid #2f3336",
        borderRadius: 14,
        padding: "14px 16px",
      }}
    >
      <div style={{ display: "flex", gap: 11 }}>
        {/* Avatar */}
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #8B5CF6, #6366F1)",
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 14,
            fontWeight: 700,
            color: "white",
          }}
        >
          S
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: 5,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontWeight: 700, fontSize: 14, color: "#e7e9ea" }}>
                Your Channel
              </span>
              <span style={{ fontSize: 13, color: "#71767b" }}>@yourchannel</span>
            </div>
            <span style={{ color: "#e7e9ea", fontSize: 16, fontWeight: 900 }}>𝕏</span>
          </div>
          <p
            style={{
              fontSize: 13,
              color: "#e7e9ea",
              whiteSpace: "pre-wrap",
              lineHeight: 1.55,
              margin: 0,
              wordBreak: "break-word",
            }}
          >
            {text}
          </p>
          {/* Engagement bar */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 12,
              paddingTop: 10,
              borderTop: "1px solid #1e2732",
            }}
          >
            <div style={{ display: "flex", gap: 18 }}>
              {[
                { icon: <MessageCircle size={14} />, count: "12" },
                { icon: <Repeat2 size={14} />, count: "48" },
                { icon: <Heart size={14} />, count: "284" },
                { icon: <BarChart3 size={14} />, count: "14.2K" },
              ].map(({ icon, count }, i) => (
                <span
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    color: "#71767b",
                    fontSize: 12,
                    cursor: "default",
                    userSelect: "none",
                  }}
                >
                  {icon}
                  <span>{count}</span>
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={onPost}
              style={{
                background: "#1d9bf0",
                borderRadius: 999,
                padding: "5px 18px",
                border: "none",
                color: "white",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
                transition: "opacity 0.15s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
            >
              Post
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── LinkedIn post mockup ──────────────────────────────────────────────────
function LinkedInMockup({
  text,
}: {
  text: string;
}) {
  return (
    <div
      style={{
        background: "#1b1f23",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 14,
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "13px 14px 10px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 6,
              background: "linear-gradient(135deg, #8B5CF6, #6366F1)",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontWeight: 800,
              fontSize: 15,
            }}
          >
            S
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: "#e0e0e0" }}>
              Your Channel
            </div>
            <div style={{ fontSize: 11, color: "#9e9e9e" }}>Creator · 1st</div>
          </div>
        </div>
        <span style={{ fontSize: 18, color: "#0a66c2", fontWeight: 900 }}>in</span>
      </div>
      {/* Post text */}
      <div style={{ padding: "0 14px 12px" }}>
        <p
          style={{
            fontSize: 13,
            color: "#c4c4c4",
            whiteSpace: "pre-wrap",
            lineHeight: 1.65,
            margin: 0,
            display: "-webkit-box",
            WebkitLineClamp: 5,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            wordBreak: "break-word",
          }}
        >
          {text}
        </p>
      </div>
      {/* Engagement */}
      <div
        style={{
          padding: "8px 14px 12px",
          borderTop: "1px solid rgba(255,255,255,0.07)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", gap: 14 }}>
          {[
            { icon: <ThumbsUp size={13} />, label: "Like" },
            { icon: <MessageCircle size={13} />, label: "Comment" },
            { icon: <Repeat2 size={13} />, label: "Repost" },
            { icon: <Send size={13} />, label: "Send" },
          ].map(({ icon, label }) => (
            <span
              key={label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                color: "#9e9e9e",
                fontSize: 11,
                cursor: "default",
                userSelect: "none",
              }}
            >
              {icon} {label}
            </span>
          ))}
        </div>
        <span
          style={{
            color: "#9e9e9e",
            fontSize: 11,
            userSelect: "none",
          }}
        >
          Copy and paste into LinkedIn
        </span>
      </div>
    </div>
  );
}

// ─── YouTube Community post mockup ─────────────────────────────────────────
function YTCommunityMockup({
  text,
}: {
  text: string;
}) {
  return (
    <div
      style={{
        background: "#1b1b1b",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 14,
        overflow: "hidden",
      }}
    >
      <div style={{ padding: "13px 14px 10px", display: "flex", alignItems: "center", gap: 10 }}>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #F87171, #ef4444)",
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontWeight: 800,
            fontSize: 14,
          }}
        >
          S
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: "#e0e0e0" }}>Your Channel</div>
          <div style={{ fontSize: 11, color: "#9e9e9e" }}>@yourchannel · just now</div>
        </div>
      </div>
      <div style={{ padding: "0 14px 12px" }}>
        <p
          style={{
            fontSize: 13,
            color: "#c4c4c4",
            whiteSpace: "pre-wrap",
            lineHeight: 1.65,
            margin: 0,
            display: "-webkit-box",
            WebkitLineClamp: 5,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            wordBreak: "break-word",
          }}
        >
          {text}
        </p>
      </div>
      <div
        style={{
          padding: "8px 14px 12px",
          borderTop: "1px solid rgba(255,255,255,0.07)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", gap: 14 }}>
          {[
            { icon: <ThumbsUp size={13} />, label: "Like" },
            { icon: <MessageCircle size={13} />, label: "Reply" },
          ].map(({ icon, label }) => (
            <span
              key={label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                color: "#9e9e9e",
                fontSize: 11,
                cursor: "default",
                userSelect: "none",
              }}
            >
              {icon} {label}
            </span>
          ))}
        </div>
        <span
          style={{
            color: "#9e9e9e",
            fontSize: 11,
            userSelect: "none",
          }}
        >
          Copy and paste into YouTube Community
        </span>
      </div>
    </div>
  );
}

// ─── Main SocialCard ────────────────────────────────────────────────────────
export function SocialCard({ data, error, animDelay }: SocialCardProps) {
  const streamUrl = useStreamsnap((s) => s.streamUrl);

  const shortUrl = toShortYouTubeUrl(streamUrl);

  const allDrafts = [
    `X / Twitter:\n${data.twitter}`,
    `LinkedIn:\n${data.linkedin}`,
    `YouTube Community:\n${data.youtube_community}`,
  ].join("\n\n---\n\n");

  function handleTwitter() {
    const tweetText =
      data.twitter.length > MAX_TWEET_TEXT
        ? data.twitter.slice(0, MAX_TWEET_TEXT - 1) + "…"
        : data.twitter;
    const text = encodeURIComponent(`${tweetText}\n\n${shortUrl}`);
    window.open(`https://x.com/intent/tweet?text=${text}`, "_blank");
  }

  return (
    <ResultCard
      title="Social Posts"
      icon={<Share2 size={14} />}
      accent="#60A5FA"
      copyText={allDrafts}
      error={error}
      full
      animDelay={animDelay}
    >
      <div className="space-y-5">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#71717a]">
          Preview · how it will look when posted
        </p>

        {/* ── X / Twitter ── */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] font-semibold" style={{ color: "#60A5FA" }}>
              𝕏 / Twitter
            </span>
            <CopyButton text={`${data.twitter}\n\n${shortUrl}`} accent="#60A5FA" />
          </div>
          <XPostMockup text={data.twitter} onPost={handleTwitter} />
        </div>

        {/* ── LinkedIn ── */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] font-semibold" style={{ color: "#818CF8" }}>
              LinkedIn
            </span>
            <CopyButton text={data.linkedin} accent="#818CF8" />
          </div>
          <LinkedInMockup text={data.linkedin} />
        </div>

        {/* ── YouTube Community ── */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] font-semibold" style={{ color: "#F87171" }}>
              YouTube Community
            </span>
            <CopyButton text={data.youtube_community} accent="#F87171" />
          </div>
          <YTCommunityMockup text={data.youtube_community} />
        </div>
      </div>
    </ResultCard>
  );
}
