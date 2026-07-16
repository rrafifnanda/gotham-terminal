// ponytail: mock overview data structured according to spesifikasi-mock-data-gotham-crypto-terminal.md
export const mockOverview = {
  tickers: [
    { symbol: "BTC", name: "Bitcoin", price: 68250.12, change24h: 2.3 },
    { symbol: "ETH", name: "Ethereum", price: 3540.80, change24h: -1.1 },
    { symbol: "SOL", name: "Solana", price: 148.25, change24h: 5.4 },
    { symbol: "LINK", name: "Chainlink", price: 15.65, change24h: 1.2 },
    { symbol: "AVAX", name: "Avalanche", price: 28.90, change24h: -0.4 },
    { symbol: "NEAR", name: "Near Protocol", price: 5.12, change24h: 3.8 },
    { symbol: "BAT", name: "Basic Att. Token", price: 0.248, change24h: -2.3 }
  ],
  miniCharts: [
    { symbol: "BTC", points: [67100, 67300, 67200, 67600, 67900, 68100, 68250.12] },
    { symbol: "ETH", points: [3590, 3580, 3560, 3570, 3530, 3520, 3540.80] }
  ],
  latestNews: [
    { id: 1, title: "SEC Approves Spot Ethereum ETFs for Trading Next Week", source: "BlockSignals", time: "5m ago", sentiment: "positive" },
    { id: 2, title: "Whale Wallet Moves $45M BTC from Cold Storage to Exchange", source: "GothamWatcher", time: "22m ago", sentiment: "neutral" },
    { id: 3, title: "Layer-2 Gas Fees Drop to Record Lows After Upgrades", source: "CoinPulse", time: "1h ago", sentiment: "positive" }
  ],
  fearGreedIndex: { value: 62, label: "Greed" },
  portfolioSummary: { totalValue: 28725.10, pnl24h: 2.45 },
  whaleAlerts: [
    { id: 1, amount: "1,200 BTC", direction: "exchange_in", time: "2m ago" },
    { id: 2, amount: "45,000 SOL", direction: "exchange_out", time: "12m ago" },
    { id: 3, amount: "8,500 ETH", direction: "wallet_transfer", time: "34m ago" }
  ]
};
