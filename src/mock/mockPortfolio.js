// ponytail: mock portfolio data structured according to spesifikasi-mock-data-gotham-crypto-terminal.md
export const mockPortfolio = {
  holdings: [
    { symbol: "BTC", name: "Bitcoin", amount: 0.25, avgBuyPrice: 60000, currentPrice: 68250.12 },
    { symbol: "ETH", name: "Ethereum", amount: 2.5, avgBuyPrice: 3100, currentPrice: 3540.80 },
    { symbol: "SOL", name: "Solana", amount: 15, avgBuyPrice: 120, currentPrice: 148.25 }
  ],
  history: [
    { date: "2026-07-10", value: 27100.50 },
    { date: "2026-07-11", value: 27450.20 },
    { date: "2026-07-12", value: 27300.00 },
    { date: "2026-07-13", value: 27800.80 },
    { date: "2026-07-14", value: 28100.00 },
    { date: "2026-07-15", value: 28400.30 },
    { date: "2026-07-16", value: 28725.10 }
  ]
};
