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

export const DEMO_STREAM_URL = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

export const DEMO_VIDEO_METADATA = {
  title: "Building a Full-Stack SaaS in One Stream — Auth, Stripe & Deploy",
  duration: "2:14:33",
  channel: "DevCraft Live",
};

export const DEMO_SUMMARY: SummaryOutput = {
  summary:
    "In this 2-hour build session, we shipped a complete SaaS from a blank repo all the way to production. We covered user authentication with Clerk, subscription billing via Stripe, a Next.js 14 App Router frontend, and a Postgres-backed API — then deployed the whole stack to Vercel and Railway. By the end of stream we had real users signing up and a live Stripe webhook processing payments. Every major blocker (JWT mismatch, webhook signature failure, Edge runtime incompatibility) was debugged live and explained in real time.",
};

export const DEMO_TITLES: TitleOutput = {
  titles: [
    "I Built a Full SaaS in One Stream (Auth + Stripe + Deploy)",
    "Zero to Production: Full-Stack SaaS in 2 Hours — Live Coding",
    "How We Shipped a Complete SaaS App Before the Stream Ended",
    "Building SaaS LIVE: Next.js 14, Clerk, Stripe & Vercel in One Take",
    "Full-Stack SaaS From Scratch — Auth, Billing & Deploy in 2 Hours",
  ],
};

export const DEMO_CHAPTERS: ChapterOutput = {
  chapters: [
    { timestamp: "00:00", label: "Intro & what we're building today" },
    { timestamp: "04:18", label: "Project setup — Next.js 14 & Tailwind" },
    { timestamp: "14:52", label: "Clerk auth integration (sign-in / sign-up)" },
    { timestamp: "31:07", label: "Database schema with Drizzle + Neon Postgres" },
    { timestamp: "48:33", label: "Stripe products & checkout session" },
    { timestamp: "1:04:22", label: "Webhook handler + subscription sync bug" },
    { timestamp: "1:22:40", label: "Protected dashboard & billing portal" },
    { timestamp: "1:38:15", label: "Deploy to Vercel + Railway (live)" },
    { timestamp: "1:55:04", label: "First real user signs up during stream 🎉" },
    { timestamp: "2:08:30", label: "Recap, next steps & live Q&A" },
  ],
};

export const DEMO_DESCRIPTION: DescriptionOutput = {
  description: `🔥 We built a complete SaaS app — authentication, billing, database, and deployment — in a single 2-hour live stream. No cuts, no prep, just raw building.

⏱ CHAPTERS
00:00 Intro & what we're building
04:18 Project setup — Next.js 14 & Tailwind
14:52 Clerk auth integration
31:07 Database schema with Drizzle + Neon
48:33 Stripe products & checkout session
1:04:22 Webhook handler & subscription sync
1:22:40 Protected dashboard & billing portal
1:38:15 Deploy to Vercel + Railway
1:55:04 First real user signs up 🎉
2:08:30 Recap, Q&A & what's next

🛠 TECH STACK
• Next.js 14 (App Router) + TypeScript
• Clerk — authentication & user management
• Stripe — subscriptions, webhooks, billing portal
• Drizzle ORM + Neon Postgres
• Vercel (frontend) · Railway (API/database)

🔗 LINKS
→ GitHub repo: github.com/devcraft/saas-stream
→ Live app: saasstream.devcraft.io
→ Join Discord: discord.gg/devcraft

📌 Pinned comment has full chapter links + resources.

#buildinpublic #nextjs #saas #fullstack #stripe #coding #livecoding`,
};

export const DEMO_PINNED_COMMENT: PinnedCommentOutput = {
  comment: `📌 Full resource list from today's stream:

⏱ CHAPTERS (click to jump)
• 14:52 — Clerk auth setup
• 31:07 — Drizzle + Neon Postgres
• 48:33 — Stripe checkout
• 1:04:22 — Webhook debugging (the juicy part)
• 1:38:15 — Live deploy

🔗 LINKS
→ GitHub: github.com/devcraft/saas-stream
→ Live app: saasstream.devcraft.io
→ Clerk docs: clerk.com/docs
→ Stripe webhooks guide: stripe.com/docs/webhooks

💬 Drop your questions below — I check every comment. If you want to see Part 2 (adding team accounts + usage limits), hit Like so YouTube knows to recommend it!`,
};

export const DEMO_THUMBNAIL: ThumbnailOutput = {
  timestamp: "1:04:22",
  reason:
    "Peak tension moment — Stripe webhooks were silently failing and the fix came down to a single missing header. The on-camera reaction + visible error screen stops the scroll.",
  text_options: [
    "MY STRIPE WEBHOOKS WERE BROKEN (for 20 minutes)",
    "The Bug That Almost Killed the Stream",
    "When $0 Payments Hit Your Database 💀",
  ],
};

export const DEMO_CLIPS: ClipOutput = {
  clips: [
    {
      start: "14:52",
      end: "18:30",
      title: "Clerk Auth in 3 Minutes — The Cleanest Setup I've Ever Done",
      reason:
        "High-density setup moment with zero dead air. Great standalone Short for devs evaluating auth libraries.",
    },
    {
      start: "1:04:22",
      end: "1:09:45",
      title: "Stripe Webhooks Were Broken — Here's the Fix",
      reason:
        "Tense debugging arc with a satisfying resolution. High rewatch value and strong emotional hook.",
    },
    {
      start: "1:55:04",
      end: "1:57:30",
      title: "First Real User Signs Up During the Stream 🎉",
      reason:
        "Authentic reaction, shareable moment, great for community posts and YouTube Shorts.",
    },
    {
      start: "48:33",
      end: "54:10",
      title: "Stripe Checkout in Under 5 Minutes",
      reason:
        "Tight, tutorial-style clip. Ranks well standalone as a Short and TikTok tutorial.",
    },
    {
      start: "2:08:30",
      end: "2:14:33",
      title: "What I'd Do Differently If I Built This Again",
      reason:
        "Reflective outro clips perform strongly as watch-to-end content. Good CTA hook for subscribers.",
    },
  ],
};

export const DEMO_SOCIAL: SocialOutput = {
  twitter:
    "Just shipped a full SaaS — auth, billing & deploy — in ONE live stream 🚀\n\nStripe webhooks, Clerk auth, Neon DB, Vercel deploy. All live, no cuts.\n\nReplay is up 👇 #buildinpublic #nextjs",
  linkedin: `Shipped a complete SaaS product in a single 2-hour live stream — and I'm not sure I'll ever build any other way.

We went from zero to production: Clerk authentication, Stripe subscriptions, Drizzle + Neon Postgres, and a full deploy to Vercel and Railway. Every bug was fixed on camera, every decision explained in real time.

The moment a real user signed up while we were still live made the whole thing worth it.

Full replay is linked below — chapters in the description so you can jump straight to the parts that matter to you.

#buildinpublic #saas #nextjs #stripe #fullstackdevelopment`,
  youtube_community: `The replay is LIVE 🎉

We built an entire SaaS in one stream — auth, billing, database, and deploy. And yes, a real user signed up while we were still live.

Chapters are in the description so you can skip to whatever you want (the Stripe webhook debugging at 1:04:22 is… a journey 😅).

What would you want to see in Part 2? Adding team accounts? Usage-based billing? Drop it below 👇`,
};
