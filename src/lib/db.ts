/**
 * WealthOS — SQLite Database Singleton
 * Provides a single shared connection for all API routes.
 */
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = path.join(process.cwd(), 'wealthos.db');

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (_db) return _db;

  if (!fs.existsSync(DB_PATH)) {
    throw new Error(
      `Database not found at ${DB_PATH}.\nRun: npm run db:init`
    );
  }

  _db = new Database(DB_PATH);
  _db.pragma('journal_mode = WAL');
  _db.pragma('foreign_keys = ON');
  return _db;
}

/* ── Typed query helpers ─────────────────────────────────── */

export function getPositions() {
  return getDb().prepare('SELECT * FROM positions ORDER BY asset_type, name').all();
}

export function getTrades(limit = 50, paperOnly?: boolean) {
  const where = paperOnly !== undefined ? 'WHERE is_paper = ?' : '';
  const args = paperOnly !== undefined ? [paperOnly ? 1 : 0] : [];
  return getDb()
    .prepare(`SELECT * FROM trades ${where} ORDER BY trade_date DESC LIMIT ?`)
    .all(...args, limit);
}

export function getIncome(limit = 100) {
  return getDb()
    .prepare('SELECT * FROM income ORDER BY income_date DESC LIMIT ?')
    .all(limit);
}

export function getSignals(asset?: string, limit = 20) {
  if (asset) {
    return getDb()
      .prepare('SELECT * FROM signals WHERE asset = ? ORDER BY signal_date DESC LIMIT ?')
      .all(asset, limit);
  }
  return getDb()
    .prepare('SELECT * FROM signals ORDER BY signal_date DESC LIMIT ?')
    .all(limit);
}

export function insertTrade(trade: Record<string, unknown>) {
  const stmt = getDb().prepare(`
    INSERT INTO trades (trade_date,asset_type,symbol,direction,quantity,price,
      total_sgd,platform,is_paper,signal_reason,nk_score,status)
    VALUES (@trade_date,@asset_type,@symbol,@direction,@quantity,@price,
      @total_sgd,@platform,@is_paper,@signal_reason,@nk_score,@status)
  `);
  return stmt.run(trade);
}

export function insertSignal(signal: Record<string, unknown>) {
  const stmt = getDb().prepare(`
    INSERT INTO signals (signal_date,asset,timeframe,rsi_14,macd_val,ema_50,ema_200,
      cmf,fear_greed,nk_score,action,entry_price,target,stop_loss,notes)
    VALUES (@signal_date,@asset,@timeframe,@rsi_14,@macd_val,@ema_50,@ema_200,
      @cmf,@fear_greed,@nk_score,@action,@entry_price,@target,@stop_loss,@notes)
  `);
  return stmt.run(signal);
}

export function insertIncome(income: Record<string, unknown>) {
  const stmt = getDb().prepare(`
    INSERT INTO income (income_date,source,asset,amount_sgd,currency,frequency,platform,notes)
    VALUES (@income_date,@source,@asset,@amount_sgd,@currency,@frequency,@platform,@notes)
  `);
  return stmt.run(income);
}

export function updatePositionPrice(symbol: string, price: number) {
  getDb()
    .prepare('UPDATE positions SET current_price=?, last_updated=datetime("now") WHERE symbol=?')
    .run(price, symbol);
}

export function getTotalPassiveIncomeByMonth() {
  return getDb().prepare(`
    SELECT strftime('%Y-%m', income_date) as month,
           SUM(amount_sgd) as total
    FROM income
    GROUP BY month
    ORDER BY month DESC
    LIMIT 24
  `).all();
}

export function getPortfolioSummary() {
  const positions = getDb().prepare(`
    SELECT asset_type,
           COUNT(*) as count,
           SUM(quantity * COALESCE(current_price, avg_cost)) as total_value
    FROM positions
    GROUP BY asset_type
  `).all() as Array<{asset_type: string; count: number; total_value: number}>;

  const totalIncome = getDb()
    .prepare('SELECT COALESCE(SUM(amount_sgd),0) as total FROM income')
    .get() as {total: number};

  const openTrades = getDb()
    .prepare("SELECT COUNT(*) as count FROM trades WHERE status='OPEN'")
    .get() as {count: number};

  return { positions, totalIncome: totalIncome.total, openTrades: openTrades.count };
}
