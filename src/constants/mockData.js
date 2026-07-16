// Mock data for Gotham Crypto Terminal preview mode
// ponytail: hardcoded static mock data to keep landing page fast and independent of real API keys in this phase.

export const TICKER_DATA = [
  { symbol: "BTC/USDT", name: "Bitcoin", price: 64230.50, change: 1.45, isUp: true },
  { symbol: "ETH/USDT", name: "Ethereum", price: 3450.20, change: -0.85, isUp: false },
  { symbol: "SOL/USDT", name: "Solana", price: 142.75, change: 4.82, isUp: true },
  { symbol: "LINK/USDT", name: "Chainlink", price: 15.10, change: 0.15, isUp: true },
  { symbol: "BAT/USDT", name: "Basic Att. Token", price: 0.245, change: -2.31, isUp: false }
];

export const NEWS_DATA = [
  { id: 1, title: "SEC Approves Spot Ethereum ETFs for Trading Next Week", source: "BlockSignals", time: "5m ago", sentiment: "Bullish" },
  { id: 2, title: "Whale Wallet Moves $45M BTC from Cold Storage to Exchange", source: "GothamWatcher", time: "22m ago", sentiment: "Neutral" },
  { id: 3, title: "Layer-2 Gas Fees Drop to Record Lows After Upgrades", source: "CoinPulse", time: "1h ago", sentiment: "Bullish" },
  { id: 4, title: "Solana Network Dynamic Fees Proposal Gains 94% Vote", source: "SolReporter", time: "2h ago", sentiment: "Bullish" }
];

export const WHALE_DATA = [
  { id: 1, action: "TRANSFER", asset: "BTC", amount: "1,200", value: "$77.1M", from: "Unknown Wallet", to: "Binance", time: "2m ago" },
  { id: 2, action: "BUY ORDER", asset: "SOL", amount: "45,000", value: "$6.4M", from: "Whale #089", to: "Raydium", time: "12m ago" },
  { id: 3, action: "WITHDRAW", asset: "ETH", amount: "8,500", value: "$29.3M", from: "Coinbase", to: "Safe Vault", time: "34m ago" }
];

export const FEAR_GREED_VALUE = 74; // Greed
