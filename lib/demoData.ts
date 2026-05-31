import type {
  SummaryOutput,
  TitleOutput,
  ChapterOutput,
  DescriptionOutput,
  PinnedCommentOutput,
  ThumbnailOutput,
  ClipOutput,
  SocialOutput,
} from "@/types";

export const DEMO_STREAM_URL = "https://www.youtube.com/watch?v=hS1YqcewH0c";

export const DEMO_VIDEO_METADATA = {
  title: "OpenAI DevDay 2025 — Opening Keynote (Replay)",
  duration: "1:32:10",
  channel: "OpenAI",
};

export const DEMO_SUMMARY: SummaryOutput = {
  summary:
    "Highlights from the DevDay 2025 opening keynote: new releases across models and tooling, practical demos, and what’s next for building agentic products. This recap focuses on the big announcements, the most actionable developer takeaways, and the moments that clearly show where the platform is headed over the next year.",
};

export const DEMO_TITLES: TitleOutput = {
  titles: [
    "Everything Announced at OpenAI DevDay 2025 (In One Recap)",
    "OpenAI DevDay 2025 Keynote: Biggest Launches & Demos",
    "DevDay 2025: New Models, New Tools, What It Means for Builders",
    "OpenAI DevDay 2025 — Keynote Highlights You’ll Actually Use",
    "DevDay 2025 Keynote Recap: Agents, Tools, and What’s Next",
  ],
};

export const DEMO_CHAPTERS: ChapterOutput = {
  chapters: [
    { timestamp: "00:00", label: "Kickoff & agenda" },
    { timestamp: "06:40", label: "Key announcements overview" },
    { timestamp: "18:05", label: "Live demo: agentic workflows" },
    { timestamp: "33:20", label: "New developer tooling + APIs" },
    { timestamp: "48:10", label: "Performance, safety, and reliability notes" },
    { timestamp: "1:03:55", label: "Use-cases: support, sales, creative" },
    { timestamp: "1:18:30", label: "Wrap-up & what’s next" },
  ],
};

export const DEMO_DESCRIPTION: DescriptionOutput = {
  description: `OpenAI DevDay 2025 — Opening Keynote (Replay)

⏱ CHAPTERS
00:00 Kickoff & agenda
06:40 Key announcements overview
18:05 Live demo: agentic workflows
33:20 New developer tooling + APIs
48:10 Performance, safety, and reliability notes
1:03:55 Use-cases: support, sales, creative
1:18:30 Wrap-up & what’s next

🔗 LINKS
• DevDay page: openai.com/devday
• More livestreams: openai.com/live

#OpenAIDevDay #OpenAI #AI #Developers`,
};

export const DEMO_PINNED_COMMENT: PinnedCommentOutput = {
  comment: `📌 Helpful links

• DevDay 2025: openai.com/devday
• Past replays: openai.com/live

What announcement are you most excited to build with?`,
};

export const DEMO_THUMBNAIL: ThumbnailOutput = {
  timestamp: "18:05",
  reason:
    "The first big on-stage demo moment—clear visuals, high energy, and a concrete \"wow\" payoff.",
  text_options: [
    "DEV DAY 2025: THE BIG REVEAL",
    "OPENAI DEV DAY — KEYNOTE HIGHLIGHTS",
    "WHAT BUILDERS NEED TO KNOW (2025)",
  ],
};

export const DEMO_CLIPS: ClipOutput = {
  clips: [
    {
      start: "06:40",
      end: "12:15",
      title: "All the Key Announcements in 5 Minutes",
      reason:
        "Fast-paced overview that works as a standalone short-form recap.",
    },
    {
      start: "18:05",
      end: "23:20",
      title: "The Demo That Shows Where Agents Are Going",
      reason:
        "Clear before/after payoff; easy to understand without extra context.",
    },
    {
      start: "33:20",
      end: "38:05",
      title: "Developer Tools Update: What Changed",
      reason:
        "Practical developer-focused section with concrete takeaways.",
    },
    {
      start: "48:10",
      end: "52:40",
      title: "Safety + Reliability: The Most Important Notes",
      reason:
        "Short, quotable segment that adds credibility and context.",
    },
    {
      start: "1:18:30",
      end: "1:22:40",
      title: "Wrap-Up: What’s Next for Builders",
      reason:
        "Strong summary moment and natural CTA for following updates.",
    },
  ],
};

export const DEMO_SOCIAL: SocialOutput = {
  twitter:
    "OpenAI DevDay 2025 keynote replay is up.\n\nBig updates for builders: new models, better tooling, and practical demos.\n\nWatch the replay 👇",
  linkedin: `Just watched the OpenAI DevDay 2025 opening keynote replay.

The most exciting part: the gap between “cool demo” and “shippable product” is shrinking fast — especially for agentic workflows and developer tooling.

If you’re building with AI in production, this keynote is worth your time. Chapters make it easy to jump to what you care about.

#OpenAI #DevDay #AI #Developers`,
  youtube_community: `DevDay 2025 keynote replay is up.

What was your favorite announcement, and what are you planning to build with it?`,
};

// Source for the demo stream: OpenAI DevDay 2025 page links to the YouTube replay.
export const DEMO_STREAM_SOURCE = "https://openai.com/devday/";
