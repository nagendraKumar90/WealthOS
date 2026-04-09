#!/usr/bin/env node
/**
 * WealthOS — Local Database Initialiser
 * Run once: npm run db:init
 * Creates wealthos.db in the project root with all tables.
 */

const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'wealthos.db');
const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  /* ── Portfolio positions ─────────────────────────────────── */
  CREATE TABLE IF NOT EXISTS positions (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    asset_type  TEXT NOT NULL,          -- 'sg_etf','sg_reit','india_mf','crypto','bond','cash'
    symbol      TEXT NOT NULL,
    name        TEXT NOT NULL,
    platform    TEXT NOT NULL,          -- 'Coinhako','Coinbase','POEMS','Endowus','Groww','Zerodha'
    currency    TEXT NOT NULL DEFAULT 'SGD',
    quantity    REAL NOT NULL DEFAULT 0,
    avg_cost    REAL NOT NULL DEFAULT 0,
    current_price REAL,
    last_updated TEXT,
    notes       TEXT,
    created_at  TEXT DEFAULT (datetime('now'))
  );

  /* ── Trade / action log ──────────────────────────────────── */
  CREATE TABLE IF NOT EXISTS trades (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    trade_date    TEXT NOT NULL,
    asset_type    TEXT NOT NULL,
    symbol        TEXT NOT NULL,
    direction     TEXT NOT NULL,         -- 'BUY','SELL','HOLD','WATCH'
    quantity      REAL,
    price         REAL,
    total_sgd     REAL,
    platform      TEXT,
    is_paper      INTEGER DEFAULT 1,     -- 1=paper trade, 0=real
    approved_by   TEXT DEFAULT 'Nagendra Kumar',
    signal_reason TEXT,
    nk_score      INTEGER,              -- 0-100 NK composite score
    status        TEXT DEFAULT 'OPEN',  -- 'OPEN','CLOSED','CANCELLED'
    pnl_sgd       REAL DEFAULT 0,
    created_at    TEXT DEFAULT (datetime('now'))
  );

  /* ── Passive income log ──────────────────────────────────── */
  CREATE TABLE IF NOT EXISTS income (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    income_date TEXT NOT NULL,
    source      TEXT NOT NULL,           -- 'REIT_DIV','BOND_INT','ETH_STAKE','T_BILL','SIP_SWP'
    asset       TEXT NOT NULL,
    amount_sgd  REAL NOT NULL,
    currency    TEXT DEFAULT 'SGD',
    frequency   TEXT,                    -- 'monthly','quarterly','semi-annual','one-time'
    platform    TEXT,
    notes       TEXT,
    created_at  TEXT DEFAULT (datetime('now'))
  );

  /* ── Market signals ──────────────────────────────────────── */
  CREATE TABLE IF NOT EXISTS signals (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    signal_date TEXT NOT NULL,
    asset       TEXT NOT NULL,
    timeframe   TEXT DEFAULT 'DAILY',
    rsi_14      REAL,
    macd_val    REAL,
    macd_signal REAL,
    ema_50      REAL,
    ema_200     REAL,
    cmf         REAL,
    fear_greed  INTEGER,
    nk_score    INTEGER,
    action      TEXT,                   -- 'STRONG_BUY','BUY','WATCH','SELL','STRONG_SELL'
    entry_price REAL,
    target      REAL,
    stop_loss   REAL,
    notes       TEXT,
    created_at  TEXT DEFAULT (datetime('now'))
  );

  /* ── Seed: your actual positions as of April 2026 ──────── */
  INSERT OR IGNORE INTO positions (asset_type,symbol,name,platform,currency,quantity,avg_cost,current_price,notes) VALUES
    ('crypto','BTC','Bitcoin','Coinhako','SGD',0.02381111,90644,90644,'Coinhako — target 60% of crypto'),
    ('crypto','ETH','Ethereum','Coinhako','SGD',0.485982,2812,2812,'Coinhako — migrate to Coinbase for staking'),
    ('crypto','ETH','Ethereum','Coinbase','SGD',0.1776,2812,2812,'Coinbase — enable staking 3.5% yield'),
    ('crypto','BNB','BNB','Coinhako','SGD',0.81154636,769,769,'Reduce by 50% — keep S$312 only'),
    ('crypto','LINK','Chainlink','Coinhako','SGD',13.15,11.51,11.51,'Keep — oracle infrastructure, institutional use'),
    ('crypto','USDC','USD Coin','Coinhako','SGD',0,1,1,'Target: S$538 reserve for dip buying'),
    ('sg_etf','CLR','Lion-Phillip S-REIT ETF','POEMS','SGD',0,0,0,'APPROVED: Buy S$2,000 — pending POEMS'),
    ('sg_reit','CLINT','CapitaLand India Trust','POEMS','SGD',0,0,0,'APPROVED: Buy S$1,500 — pending POEMS'),
    ('bond','T-BILL-SG','Singapore T-Bills 6M','DBS','SGD',0,0,0,'APPROVED: Apply S$10,000 via DBS iBanking'),
    ('bond','SSB','Singapore Savings Bonds','DBS','SGD',0,0,0,'APPROVED: Apply S$10,000 via DBS iBanking'),
    ('india_mf','PPFCG','Parag Parikh Flexi Cap Direct','Groww','INR',0,0,0,'APPROVED Tranche 1: INR 100,000'),
    ('india_mf','HDFCMC','HDFC Mid Cap Direct','Groww','INR',0,0,0,'APPROVED Tranche 1: INR 75,000'),
    ('india_mf','UTINIFTY','UTI Nifty 50 Index Direct','Groww','INR',0,0,0,'APPROVED Tranche 1: INR 25,000'),
    ('india_mf','ABSLFC','ABSL Flexi Cap Regular','ABSL/HDFC','INR',0,0,0,'Switch to Direct on Kuvera'),
    ('india_mf','ABSLDI','ABSL Digital India Regular','ABSL/HDFC','INR',0,0,0,'Switch to Direct on Kuvera'),
    ('india_mf','ABSLMC','ABSL Midcap Regular','ABSL/HDFC','INR',0,0,0,'Switch to Direct on Kuvera'),
    ('cash','DBS-CASH','DBS Bank Cash','DBS','SGD',34000,1,1,'S$34K — deploy S$20K into T-Bills+SSB'),
    ('sg_etf','ENDOWUS-SRS','Endowus SRS - iShares S&P500','Endowus','SGD',1,30000,30000,'S$30K in SRS — iShares Core S&P 500 ETF');

  /* ── Seed: first approved trades ───────────────────────── */
  INSERT OR IGNORE INTO trades (trade_date,asset_type,symbol,direction,total_sgd,platform,is_paper,approved_by,signal_reason,status) VALUES
    ('2026-04-08','crypto','DOGE','SELL',358.90,'Coinhako',0,'Nagendra Kumar','Meme coin — no thesis. Ceasefire rally exit window.',  'OPEN'),
    ('2026-04-08','crypto','LINK','SELL',151.48,'Coinhako',0,'Nagendra Kumar','Reduce and consolidate to S$500 position only.','OPEN'),
    ('2026-04-08','crypto','ADA','SELL',124.18,'Coinhako',0,'Nagendra Kumar','No competitive moat. Altcoin rally exit.','OPEN'),
    ('2026-04-08','crypto','BAT','SELL',28.56,'Coinhako',0,'Nagendra Kumar','Negligible. Clean portfolio.','OPEN'),
    ('2026-04-08','crypto','DOT','SELL',28.53,'Coinhako',0,'Nagendra Kumar','Obsolete cross-chain narrative.','OPEN'),
    ('2026-04-08','crypto','LTC','SELL',18.38,'Coinhako',0,'Nagendra Kumar','No institutional thesis. Legacy coin.','OPEN'),
    ('2026-04-08','crypto','BTC','BUY',734,'Coinhako',0,'Nagendra Kumar','Reinvest 70% of altcoin proceeds into BTC core position.','OPEN');
`);

db.close();
console.log('\n✅ WealthOS database initialised at:', DB_PATH);
console.log('   Tables created: positions, trades, income, signals');
console.log('   Seed data loaded: 18 positions, 7 approved trades\n');
console.log('▶  Next step: cp .env.example .env.local  then add your ANTHROPIC_API_KEY\n');
