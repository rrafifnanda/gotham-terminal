// ponytail: mock market data structured according to spesifikasi-mock-data-gotham-crypto-terminal.md
export const mockMarket = {
  watchlist: [
    { symbol: "BTC", name: "Bitcoin", price: 68250.12, change24h: 2.3, volume24h: "28.4B", sparkline: [67100, 67300, 67200, 67600, 67900, 68100, 68250.12] },
    { symbol: "ETH", name: "Ethereum", price: 3540.80, change24h: -1.1, volume24h: "14.2B", sparkline: [3590, 3580, 3560, 3570, 3530, 3520, 3540.80] },
    { symbol: "SOL", name: "Solana", price: 148.25, change24h: 5.4, volume24h: "4.8B", sparkline: [138, 140, 142, 141, 144, 146, 148.25] },
    { symbol: "LINK", name: "Chainlink", price: 15.65, change24h: 1.2, volume24h: "890M", sparkline: [15.2, 15.4, 15.3, 15.5, 15.8, 15.6, 15.65] },
    { symbol: "AVAX", name: "Avalanche", price: 28.90, change24h: -0.4, volume24h: "450M", sparkline: [29.3, 29.1, 28.8, 29.0, 28.7, 28.6, 28.90] },
    { symbol: "NEAR", name: "Near Protocol", price: 5.12, change24h: 3.8, volume24h: "310M", sparkline: [4.9, 4.8, 5.0, 5.2, 5.1, 4.9, 5.12] },
    { symbol: "BAT", name: "Basic Att. Token", price: 0.248, change24h: -2.3, volume24h: "45M", sparkline: [0.255, 0.252, 0.249, 0.250, 0.247, 0.246, 0.248] }
  ],
  chartData: {
    symbol: "BTC",
    timeframe: "1D",
    candles: [
      { time: "09:00", open: 67100, high: 67300, low: 67050, close: 67250 },
      { time: "10:00", open: 67250, high: 67400, low: 67200, close: 67380 },
      { time: "11:00", open: 67380, high: 67500, low: 67300, close: 67450 },
      { time: "12:00", open: 67450, high: 67800, low: 67400, close: 67750 },
      { time: "13:00", open: 67750, high: 67900, low: 67650, close: 67820 },
      { time: "14:00", open: 67820, high: 68100, low: 67800, close: 68050 },
      { time: "15:00", open: 68050, high: 68350, low: 68000, close: 68250 }
    ]
  },
  globalStats: { totalMarketCap: "2.48T", btcDominance: "51.4%", ethDominance: "17.1%", volume24h: "94.6B" }
};
