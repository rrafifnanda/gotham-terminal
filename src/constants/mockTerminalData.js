// Mock data for the Gotham Crypto Terminal application
// ponytail: hardcoded mock data to keep the prototype fast and independent of active API keys.

export const TICKERS = [
  { symbol: "BTC", name: "Bitcoin", price: 68250.12, change24h: 2.3, volume24h: "28.4B", sparkline: [67100, 67300, 67200, 67600, 67900, 68100, 68250.12] },
  { symbol: "ETH", name: "Ethereum", price: 3540.80, change24h: -1.1, volume24h: "14.2B", sparkline: [3590, 3580, 3560, 3570, 3530, 3520, 3540.80] },
  { symbol: "SOL", name: "Solana", price: 148.25, change24h: 5.4, volume24h: "4.8B", sparkline: [138, 140, 142, 141, 144, 146, 148.25] },
  { symbol: "LINK", name: "Chainlink", price: 15.65, change24h: 1.2, volume24h: "890M", sparkline: [15.2, 15.4, 15.3, 15.5, 15.8, 15.6, 15.65] },
  { symbol: "AVAX", name: "Avalanche", price: 28.90, change24h: -0.4, volume24h: "450M", sparkline: [29.3, 29.1, 28.8, 29.0, 28.7, 28.6, 28.90] },
  { symbol: "NEAR", name: "Near Protocol", price: 5.12, change24h: 3.8, volume24h: "310M", sparkline: [4.9, 4.8, 5.0, 5.2, 5.1, 4.9, 5.12] },
  { symbol: "BAT", name: "Basic Att. Token", price: 0.248, change24h: -2.3, volume24h: "45M", sparkline: [0.255, 0.252, 0.249, 0.250, 0.247, 0.246, 0.248] }
];

export const GLOBAL_STATS = {
  totalMarketCap: "2.48T",
  btcDominance: "51.4%",
  volume24h: "94.6B"
};

export const NEWS = [
  {
    id: 1,
    title: "SEC Approves Spot Ethereum ETFs for Trading Next Week",
    source: "BlockSignals",
    time: "5m ago",
    relatedCoins: ["ETH"],
    sentiment: "positive",
    desc: "The Securities and Exchange Commission has officially cleared the registration statements for spot Ethereum exchange-traded funds, allowing trading to commence on major exchanges."
  },
  {
    id: 2,
    title: "Whale Wallet Moves $45M BTC from Cold Storage to Exchange",
    source: "GothamWatcher",
    time: "22m ago",
    relatedCoins: ["BTC"],
    sentiment: "neutral",
    desc: "A dormant wallet holding Bitcoins mined in 2017 has transferred 660 BTC worth $45 million to a hot deposit address on Coinbase, raising concerns of potential sell-side pressure."
  },
  {
    id: 3,
    title: "Layer-2 Gas Fees Drop to Record Lows Following Dencun Upgrade",
    source: "CoinPulse",
    time: "1h ago",
    relatedCoins: ["ETH", "OP", "ARB"],
    sentiment: "positive",
    desc: "Transaction costs on leading Ethereum scaling networks have declined by up to 90% as blob transactions gain widespread adoption among rollup sequencers."
  },
  {
    id: 4,
    title: "Regulatory Pressures Rise: US DOJ Investigates Privacy Swaps",
    source: "LawChain",
    time: "3h ago",
    relatedCoins: ["XMR", "DASH"],
    sentiment: "negative",
    desc: "The Department of Justice has launched a federal inquiry into zero-knowledge privacy protocols and cross-chain swap services, looking into potential compliance lapses."
  },
  {
    id: 5,
    title: "Solana Validators Pass Proposal to Allocate 100% of Priority Fees",
    source: "SolReporter",
    time: "4h ago",
    relatedCoins: ["SOL"],
    sentiment: "positive",
    desc: "Solana network nodes have overwhelmingly voted in favor of proposal SIMD-0096, which directs all transaction priority surcharges directly to validators instead of burning half."
  }
];

export const WHALES = [
  { id: 1, amount: "1,200 BTC", usdValue: "81.9M", direction: "exchange_in", exchange: "Binance", time: "2m ago", hash: "0x7a8c...9f2b" },
  { id: 2, amount: "45,000 SOL", usdValue: "6.6M", direction: "exchange_out", exchange: "Raydium", time: "12m ago", hash: "0x91d3...e8a2" },
  { id: 3, amount: "8,500 ETH", usdValue: "30.1M", direction: "wallet_transfer", exchange: "Cold Vault", time: "34m ago", hash: "0x12c4...76f1" },
  { id: 4, amount: "12,000,000 USDT", usdValue: "12.0M", direction: "exchange_in", exchange: "OKX", time: "56m ago", hash: "0x34d5...bc0a" },
  { id: 5, amount: "750,000 LINK", usdValue: "11.7M", direction: "wallet_transfer", exchange: "Unknown Whale", time: "1h ago", hash: "0x56e6...de9b" }
];

export const GAS_TRACKER = {
  low: 12,
  medium: 18,
  high: 25,
  unit: "gwei"
};

export const FUNDING_RATES = [
  { symbol: "BTC", rate: 0.0120, openInterest: "14.2B" },
  { symbol: "ETH", rate: 0.0085, openInterest: "8.6B" },
  { symbol: "SOL", rate: 0.0240, openInterest: "2.1B" },
  { symbol: "LINK", rate: 0.0050, openInterest: "450M" }
];

export const INITIAL_HOLDINGS = [
  { symbol: "BTC", name: "Bitcoin", amount: 0.25, avgBuyPrice: 60000, currentPrice: 68250.12 },
  { symbol: "ETH", name: "Ethereum", amount: 2.5, avgBuyPrice: 3100, currentPrice: 3540.80 },
  { symbol: "SOL", name: "Solana", amount: 15, avgBuyPrice: 120, currentPrice: 148.25 }
];

export const FEAR_GREED = {
  value: 62,
  label: "Greed",
  history: [58, 60, 61, 59, 65, 63, 62]
};

export const SCREENER_COINS = [
  { symbol: "BTC", name: "Bitcoin", marketCap: "1.34T", volume24h: "28.4B", change24h: 2.3, category: "Layer 1" },
  { symbol: "ETH", name: "Ethereum", marketCap: "425.2B", volume24h: "14.2B", change24h: -1.1, category: "Layer 1" },
  { symbol: "USDT", name: "Tether", marketCap: "112.5B", volume24h: "48.1B", change24h: 0.0, category: "Stablecoin" },
  { symbol: "SOL", name: "Solana", marketCap: "68.7B", volume24h: "4.8B", change24h: 5.4, category: "Layer 1" },
  { symbol: "LINK", name: "Chainlink", marketCap: "9.2B", volume24h: "890M", change24h: 1.2, category: "DeFi" },
  { symbol: "AVAX", name: "Avalanche", marketCap: "11.2B", volume24h: "450M", change24h: -0.4, category: "Layer 1" },
  { symbol: "NEAR", name: "Near Protocol", marketCap: "5.5B", volume24h: "310M", change24h: 3.8, category: "Layer 1" },
  { symbol: "BAT", name: "Basic Att. Token", marketCap: "370M", volume24h: "45M", change24h: -2.3, category: "AdTech" },
  { symbol: "UNI", name: "Uniswap", marketCap: "4.8B", volume24h: "280M", change24h: 1.9, category: "DeFi" },
  { symbol: "AAVE", name: "Aave", marketCap: "1.5B", volume24h: "120M", change24h: 4.1, category: "DeFi" }
];

export const CANDLES = [
  { time: "09:00", open: 67100, high: 67300, low: 67050, close: 67250 },
  { time: "10:00", open: 67250, high: 67400, low: 67200, close: 67380 },
  { time: "11:00", open: 67380, high: 67500, low: 67300, close: 67450 },
  { time: "12:00", open: 67450, high: 67800, low: 67400, close: 67750 },
  { time: "13:00", open: 67750, high: 67900, low: 67650, close: 67820 },
  { time: "14:00", open: 67820, high: 68100, low: 67800, close: 68050 },
  { time: "15:00", open: 68050, high: 68350, low: 68000, close: 68250 }
];
