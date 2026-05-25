# DevSync

> Your personal AI assistant that keeps you informed without breaking your flow.

DevSync is a voice-first AI agent that aggregates your personalized **daily.dev feed**, summarizes the most relevant articles with AI, and **calls you at a scheduled time** — a voice agent walks you through your feed digest and lets you go deep on any topic mid-call.

Built for the [daily.dev Hackathon](https://app.daily.dev/hackathon) — **⚡ Content → Action** track.

---

## The Problem

As a developer, the tech industry moves incredibly fast. There are new frameworks, updates, and best practices emerging almost every day, and staying updated is a necessity. However, you can't always be glued to your laptop or stuck reading on your phone.

DevSync solves this by helping you make the most of your **passive time**—whether you're commuting, cooking, eating, or taking a walk. Instead of endlessly scrolling, DevSync **calls you**. A conversational voice agent walks you through your personalized daily.dev digest, allowing you to have a natural conversation about what's going on in the industry.

The exact same high-quality, personalized content that lives in your daily.dev feed is now accessible hands-free.

---

## ⚠️ Integration Status

| Integration | Status |
|---|---|
| daily.dev Feed & Summarization | ✅ Live |
| ElevenLabs Conversational AI | 🔜 Coming soon |
| Twilio Outbound Calls | 🔜 Coming soon |

> **Note:** ElevenLabs voice agent integration is not yet implemented. The architecture, API wrappers, and call flow are designed and in place — full voice delivery is coming in a future update.

---

## Core Features

- **Feed Aggregation** — Pulls your personalized "For You" feed directly from the daily.dev Public API, with optional bookmark filtering
- **AI Summarization** — Each article gets a concise, voice-optimized 2-3 sentence digest
- **Scheduled Calls** — Set a daily call time and DevSync rings you automatically; no app to open, no feed to scroll *(coming soon)*
- **Voice Agent** — A conversational AI agent narrates your feed digest and responds to follow-up questions mid-call *(coming soon — pending ElevenLabs integration)*
- **Deep Dive Mode** — Ask the agent to go in-depth on any article topic during the call
- **Action Layer** — Every summary ends with a concrete next step ("Try this pattern in your next PR", "Open a GitHub issue for this")
- **Cross-Platform Profile** — Merges daily.dev reading history with GitHub starred repos to build a richer interest graph (no login wall — paste your tokens)
- **Shareable Output** — Generates a shareable card per article summary

---

## Tech Stack

| Layer | Tool |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| AI Summarization | OpenRouter → Claude Haiku / GPT-4o-mini |
| Voice Agent | ElevenLabs Conversational AI *(coming soon)* |
| Outbound Calls | Twilio *(coming soon)* |
| Content Source | daily.dev Public API v1 |
| Deployment | Vercel |

No database. State is ephemeral — user tokens and call preferences are held in-memory per session. daily.dev is the source of truth for content.

---

## How It Works

```
User provides daily.dev API token + sets preferred call time
        ↓
At scheduled time → Twilio places outbound call to user's phone
        ↓
Fetch personalized "For You" feed  [GET /feeds]
        ↓
Rank articles by relevance to user's tech stack tags  [GET /profile → tags]
        ↓
Top N articles → OpenRouter LLM → Generate voice digest + action item per article
        ↓
ElevenLabs TTS streams digest audio into the live call
        ↓
User responds mid-call: "skip", "tell me more", "go deeper on X"
        ↓
Voice agent responds conversationally using article content + user context
        ↓
Call ends → Dashboard shows full summary, action items, and shareable cards
```

---

## Project Structure

```
devsync/
├── app/
│   ├── page.tsx                  # Dashboard — feed digest, call schedule, action items
│   ├── layout.tsx
│   └── api/
│       ├── feed/route.ts         # Proxy: GET /feeds — personalized "For You" feed
│       ├── bookmarks/route.ts    # Proxy: GET /bookmarks — optional feed filter
│       ├── summarize/route.ts    # POST → OpenRouter LLM: generate digest + action item
│       ├── call/
│       │   ├── schedule/route.ts # POST → schedule outbound Twilio call at user's set time
│       │   └── webhook/route.ts  # Twilio webhook handler — manages live call flow + agent responses
│       └── voice/route.ts        # POST → ElevenLabs TTS: convert digest text to audio
├── components/
│   ├── ArticleCard.tsx           # Summary card with audio player + action chip
│   ├── CallScheduler.tsx         # Phone number input + time picker for scheduling calls
│   ├── TokenSetup.tsx            # API token input (daily.dev + ElevenLabs)
│   └── ShareCard.tsx             # Shareable output card for submission
├── lib/
│   ├── dailydev.ts               # daily.dev API client (typed via openapi-typescript)
│   ├── openrouter.ts             # OpenRouter wrapper for summarization + deep dive Q&A
│   ├── elevenlabs.ts             # ElevenLabs Conversational AI wrapper
│   └── twilio.ts                 # Twilio outbound call + TwiML response builder
├── types/
│   └── daily-dev.ts              # Auto-generated from daily.dev OpenAPI spec
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 20+
- An **OpenRouter API key** ([openrouter.ai](https://openrouter.ai)) — required to run the project
- A **daily.dev account and API token** ([generate here](https://app.daily.dev) → Settings → API) — required to test the feed and summarization features

> ElevenLabs and Twilio keys are not required at this stage — those integrations are not yet active.

### Setup

```bash
# Clone and install
git clone https://github.com/your-username/devsync
cd devsync
bun install

# Set environment variables
cp .env.example .env.local
```

Add to `.env.local`:

```env
OPENROUTER_API_KEY=your_openrouter_key
```

> **Testing the feed:** Your daily.dev API token is entered directly in the app UI at runtime and is never stored server-side.

```bash
# Run locally
bun run dev
# → http://localhost:3000
```

---

## daily.dev API Reference

Base URL: `https://api.daily.dev/public/v1`  
Auth: `Authorization: Bearer <token>` header on all requests.

| Endpoint | Used For |
|---|---|
| `GET /feeds` | Personalized "For You" feed and trending posts |
| `GET /posts/{id}` | Full post content and metadata |
| `GET /bookmarks` | User's saved/unread bookmarks |
| `POST /bookmarks` | Save articles programmatically |
| `GET /search` | Keyword and tag-based post discovery |
| `GET /profile` | User tech stack tags |

Pagination is cursor-based — read `endCursor` from each response and pass as `?cursor=` on the next request.

**Rate limits:** 300 req/min (IP), 60 req/min (user).

---

## Hackathon Notes

**Track:** ⚡ Content → Action  
**Angle:** Developers read their feed but never act on it. DevSync calls you at your scheduled time — a voice agent walks through your personalized feed digest and lets you go deep on any topic, hands-free.

**What DevSync does NOT do** (to avoid rebuilding existing daily.dev features):
- Reading streaks or point systems
- A bookmark manager (bookmarks are optional input, not the core source)
- A generic news briefing

The differentiator is the **action layer** — every summary ends with a specific, personalized action tied to the user's current tech stack.

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `OPENROUTER_API_KEY` | ✅ | OpenRouter key for LLM summarization and deep dive Q&A |
| `ELEVENLABS_API_KEY` | 🔜 Soon | ElevenLabs Conversational AI for voice agent |
| `TWILIO_ACCOUNT_SID` | 🔜 Soon | Twilio account SID for outbound call scheduling |
| `TWILIO_AUTH_TOKEN` | 🔜 Soon | Twilio auth token |
| `TWILIO_PHONE_NUMBER` | 🔜 Soon | Twilio outbound number (e.g. `+1234567890`) |

The daily.dev API token and user phone number are **entered at runtime** via the UI and never persisted server-side.

---

## License

MIT
