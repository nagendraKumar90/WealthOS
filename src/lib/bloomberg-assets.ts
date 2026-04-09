export const BLOOMBERG_ASSETS: Record<string, { ticker: string; name: string; type: string; currency: string }> = {
  BTC:     { ticker: 'BTC-USD',  name: 'Bitcoin',             type: 'Crypto',    currency: 'USD' },
  ETH:     { ticker: 'ETH-USD',  name: 'Ethereum',            type: 'Crypto',    currency: 'USD' },
  LINK:    { ticker: 'LINK-USD', name: 'Chainlink',           type: 'Crypto',    currency: 'USD' },
  BNB:     { ticker: 'BNB-USD',  name: 'BNB',                 type: 'Crypto',    currency: 'USD' },
  NIFTY50: { ticker: '^NSEI',    name: 'Nifty 50',            type: 'Equity',    currency: 'INR' },
  SENSEX:  { ticker: '^BSESN',   name: 'BSE Sensex',          type: 'Equity',    currency: 'INR' },
  SP500:   { ticker: '^GSPC',    name: 'S&P 500',             type: 'Equity',    currency: 'USD' },
  NASDAQ:  { ticker: '^IXIC',    name: 'Nasdaq Composite',    type: 'Equity',    currency: 'USD' },
  STI:     { ticker: '^STI',     name: 'Straits Times Index', type: 'Equity',    currency: 'SGD' },
  GOLD:    { ticker: 'GC=F',     name: 'Gold',                type: 'Commodity', currency: 'USD' },
  OIL:     { ticker: 'CL=F',     name: 'Crude Oil (WTI)',     type: 'Commodity', currency: 'USD' },
  SILVER:  { ticker: 'SI=F',     name: 'Silver',              type: 'Commodity', currency: 'USD' },
};

export const ASSET_GROUPS = [
  { label: 'Crypto',      keys: ['BTC', 'ETH', 'LINK', 'BNB'] },
  { label: 'India',       keys: ['NIFTY50', 'SENSEX'] },
  { label: 'US Equities', keys: ['SP500', 'NASDAQ'] },
  { label: 'Singapore',   keys: ['STI'] },
  { label: 'Commodities', keys: ['GOLD', 'OIL', 'SILVER'] },
];
