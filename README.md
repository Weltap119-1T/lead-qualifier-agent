# 🎯 Lead Qualifier Agent

A production-ready **multi-agent AI pipeline** that automatically scores, enriches, and routes inbound leads the moment they hit your webhook — built in TypeScript.

**No more manually reading every contact form submission.** This system processes leads in seconds and fires a structured Telegram alert only when a lead is worth your time.

## How It Works

```
Webhook POST /lead
      │
      ▼
┌─────────────┐
│ Orchestrator│  coordinates the pipeline
└──────┬──────┘
       │
       ├──▶ [Scorer Agent]    scores lead 1-10, identifies flags
       │
       ├──▶ [Enricher Agent]  infers industry, company size, approach
       │
       ├──▶ [Storage]         saves full record to Supabase
       │
       └──▶ [Notifier]        sends Telegram alert (HIGH/MEDIUM only)
```

## Features

- 🤖 **Dual AI agents** — separate scorer and enricher for clean separation of concerns
- 📊 **Structured scoring** — 1-10 score with reasoning, flags, and priority tier
- 🔍 **Lead enrichment** — industry inference, company size, decision-maker signals
- 📱 **Telegram alerts** — formatted lead card delivered instantly, HIGH/MEDIUM only
- 🗄️ **Supabase persistence** — full lead history with priority filtering
- 🔐 **Webhook authentication** — secret header validation on all incoming requests
- ⚡ **Async processing** — 202 response fires immediately, pipeline runs in background

## Tech Stack

- **Runtime:** Node.js + TypeScript
- **AI:** Anthropic Claude (`claude-3-5-haiku`)
- **Notifications:** Telegram Bot API
- **Storage:** Supabase (PostgreSQL + JSONB)
- **Server:** Express

## Quick Start

### 1. Prerequisites
- Node.js 18+
- Anthropic API key
- Telegram bot token + chat ID
- Supabase project (free tier works)

### 2. Set up Supabase
Run `supabase_setup.sql` in your Supabase SQL editor.

### 3. Configure environment
```bash
cp .env.example .env
# Fill in all values
```

### 4. Install and run
```bash
npm install
npm run dev
```

### 5. Test the pipeline
```bash
node test-webhook.js
```

You'll receive a Telegram alert within ~5 seconds.

## API

### POST /webhook/lead
Submit a new lead for processing.

**Headers:** `X-Webhook-Secret: your_secret`

**Body:**
```json
{
  "name": "Sarah Chen",
  "email": "sarah@techcorp.io",
  "company": "TechCorp",
  "role": "Head of Operations",
  "message": "We need to automate our onboarding...",
  "budget": "$8,000",
  "timeline": "6 weeks",
  "source": "website"
}
```

**Required:** `name`, `email`, `message`

### GET /leads?priority=HIGH
Retrieve stored leads. Optional `priority` filter: `HIGH`, `MEDIUM`, `LOW`.

## Telegram Alert Format

```
🔴 NEW LEAD — HIGH PRIORITY

👤 Contact
Name: Sarah Chen
Email: sarah@techcorp.io
Company: TechCorp
Role: Head of Operations

📊 AI Score: 8/10
• Specific automation requirement described
• Clear budget provided ($8,000)
• Urgent timeline with hard deadline

🚩 Flags
• ✅ Decision maker contact (Head of Operations)
• ✅ Budget explicitly stated
• ✅ Scalability pain point identified

🔍 Intelligence
Industry: SaaS / Technology
Company size: SME
Follow up: Within 1 hour

💡 Recommended Approach
Lead with ROI framing — calculate time saved...
```

## Project Structure

```
src/
├── server.ts              # Express server, webhook endpoint
├── storage.ts             # Supabase read/write
├── types.ts               # Shared TypeScript interfaces
└── agents/
    ├── orchestrator.ts    # Pipeline coordinator
    ├── scorer.ts          # AI lead scoring agent
    ├── enricher.ts        # AI lead enrichment agent
    └── notifier.ts        # Telegram alert sender
```

## Deployment

Deploy to Railway, Render, or any Node.js host. Set all environment variables and run:

```bash
npm run build && npm start
```

Integrate with any form tool (Typeform, Tally, HubSpot) by pointing the webhook to your deployed URL.
