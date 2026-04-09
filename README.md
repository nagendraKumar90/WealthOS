# WealthOS — NK-ALPHA Wealth Manager
### Personal AI Wealth Management System — Nagendra Kumar
### Local Installation Guide

---

## What This App Does

WealthOS is your personal, local AI wealth management platform. It runs entirely on your laptop — no cloud, no subscription, no data leaving your machine.

**Features:**
- AI Wealth Advisor chat (powered by Claude)
- NK-ALPHA live trading signals (BTC, ETH, Nifty 50, LINK)
- Full portfolio view (Singapore + India + Crypto)
- Trade log with paper trading P&L
- Passive income tracker (roadmap to S$10,800/month)
- Daily market intelligence brief (live web search)

---

## Step-by-Step Installation

### Prerequisites
You need these installed first. Check by opening Terminal and typing:

```bash
node --version    # Should show v18 or higher
npm --version     # Should show v8 or higher
```

**If Node.js is not installed:**
- Mac: https://nodejs.org  (download the LTS version)
- Windows: https://nodejs.org  (download the LTS version)

---

### Step 1 — Get your Anthropic API key (5 minutes)

1. Go to: **https://console.anthropic.com**
2. Sign up (free) or log in
3. Click "API Keys" → "Create Key"
4. Copy the key (starts with `sk-ant-...`)
5. **Important:** New accounts get $5 free credit. This lasts ~2-3 weeks of daily use.

---

### Step 2 — Install the app

Open Terminal (Mac) or Command Prompt (Windows) and run these commands one by one:

```bash
# 1. Go into the wealthos folder
cd wealthos

# 2. Install all dependencies (takes 2-3 minutes)
npm install

# 3. Copy the environment template
cp .env.example .env.local
```

---

### Step 3 — Add your API key

Open the file `.env.local` in any text editor (Notepad, TextEdit, VS Code) and replace:

```
ANTHROPIC_API_KEY=sk-ant-REPLACE_WITH_YOUR_KEY
```

with your actual key:

```
ANTHROPIC_API_KEY=sk-ant-api03-xxxxxxxxxxxxxxx
```

Save the file.

---

### Step 4 — Set up the database

```bash
npm run db:init
```

You should see:
```
✅ WealthOS database initialised
   Tables created: positions, trades, income, signals
   Seed data loaded: 18 positions, 7 approved trades
```

---

### Step 5 — Start the app

```bash
npm run dev
```

You should see:
```
  ▲ Next.js 15.3.0
  - Local: http://localhost:3000
  - Ready
```

---

### Step 6 — Open the app

Open your browser and go to:

**http://localhost:3000**

WealthOS will open. You should see your dashboard with portfolio summary.

---

## How To Use

### AI Advisor Chat
- Click "AI Advisor" in the sidebar
- Use quick prompts or type anything
- Try: "Today's market brief" or "NK-ALPHA signal for BTC"

### Paper Trading Signals
- Click "NK-ALPHA Signals"
- Select BTC, ETH, Nifty 50, or LINK
- Click "Refresh with AI" for live Claude analysis
- Enable "Learning mode" to understand each indicator

### Market Brief
- Click "Market Brief"
- Click "Get today's brief"
- Claude searches the web and generates a full intelligence report

---

## Stopping the App

Press `Ctrl + C` in Terminal to stop the server.

To restart: `npm run dev`

---

## Troubleshooting

**"API key not configured" error:**
→ Check `.env.local` has your key. Restart server after changing.

**"Database not found" error:**
→ Run `npm run db:init` first.

**Port 3000 already in use:**
→ Run `npm run dev -- --port 3001` and visit http://localhost:3001

**Slow AI responses:**
→ Normal — Claude is searching the web. Takes 10-30 seconds.

**Module not found errors:**
→ Delete `node_modules` folder and run `npm install` again.

---

## API Cost Reference

| Usage | Est. tokens | Est. cost |
|-------|-------------|-----------|
| Daily market brief | ~5,000 | ~S$0.08 |
| AI chat message | ~2,000 | ~S$0.03 |
| NK-ALPHA signal | ~3,000 | ~S$0.05 |
| Full day of use | ~30,000 | ~S$0.50 |
| Monthly (daily use) | ~900,000 | ~S$15 |

Free credit covers about 1-2 weeks of daily use.

---

## File Structure

```
wealthos/
├── src/
│   ├── app/           → Pages and API routes
│   ├── components/    → All UI components
│   └── lib/           → Claude AI + Database + Market data
├── scripts/
│   └── init-db.js     → Database setup
├── wealthos.db        → Your local SQLite database (auto-created)
├── .env.local         → Your API keys (NEVER share this file)
└── README.md          → This file
```

---

## Security

- All data stays on your laptop
- API key is in `.env.local` — never commit this to git
- Database file `wealthos.db` contains your portfolio data
- No external servers receive your data except Anthropic's API

---

## What's Coming (Next Phases)

**Phase 2 (when ready):**
- Zerodha API integration (live India portfolio + trade execution)
- Coinbase API (auto-sync crypto holdings)
- Automated Monday weekly email report
- Mobile-friendly UI improvements

**Phase 3 (when ready for public):**
- Deploy to Vercel (one command)
- Multi-user support
- StashAway + Endowus sync
- Custom domain (wealthos.app)

---

*Built for Nagendra Kumar · April 2026 · NK-ALPHA v1.0*
