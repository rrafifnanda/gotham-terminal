// ponytail: mock on-chain data structured according to spesifikasi-mock-data-gotham-crypto-terminal.md
export const mockOnchain = {
  whaleAlerts: [
    { id: 1, amount: "1,200 BTC", usdValue: "81.9M", direction: "exchange_in", exchange: "Binance", time: "2m ago" },
    { id: 2, amount: "45,000 SOL", usdValue: "6.6M", direction: "exchange_out", exchange: "Raydium", time: "12m ago" },
    { id: 3, amount: "8,500 ETH", usdValue: "30.1M", direction: "wallet_transfer", exchange: "Cold Vault", time: "34m ago" },
    { id: 4, amount: "12,000,000 USDT", usdValue: "12.0M", direction: "exchange_in", exchange: "OKX", time: "56m ago" }
  ],
  gasTracker: { low: 12, medium: 18, high: 25, unit: "gwei" },
  fundingRates: [
    { symbol: "BTC", rate: 0.0120, openInterest: "14.2B" },
    { symbol: "ETH", rate: 0.0085, openInterest: "8.6B" },
    { symbol: "SOL", rate: 0.0240, openInterest: "2.1B" },
    { symbol: "LINK", rate: 0.0050, openInterest: "450M" }
  ]
};
