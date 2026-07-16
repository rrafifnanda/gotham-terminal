// ponytail: mock news and sentiment data structured according to spesifikasi-mock-data-gotham-crypto-terminal.md
export const mockNews = {
  articles: [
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
  ],
  fearGreedIndex: {
    value: 62,
    label: "Greed",
    history: [58, 60, 61, 59, 65, 63, 62]
  }
};
