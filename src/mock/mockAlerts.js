// ponytail: mock alerts data structured according to spesifikasi-mock-data-gotham-crypto-terminal.md
export const mockAlerts = {
  activeAlerts: [
    { id: 1, symbol: "BTC", condition: "above", targetPrice: 70000, status: "active" },
    { id: 2, symbol: "ETH", condition: "below", targetPrice: 3400, status: "active" }
  ],
  triggeredHistory: [
    { symbol: "SOL", condition: "above", targetPrice: 145, triggeredAt: "2h ago" },
    { symbol: "LINK", condition: "below", targetPrice: 15.00, triggeredAt: "5h ago" }
  ]
};
