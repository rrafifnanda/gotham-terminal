// ponytail: Real API integration service with clean fallback structures (zero mock files)

// API Base URLs loaded from environment variables
const COINGECKO_BASE = import.meta.env.VITE_COINGECKO_API_URL || 'https://api.coingecko.com/api/v3';
const ALTERNATIVE_BASE = import.meta.env.VITE_ALTERNATIVE_API_URL || 'https://api.alternative.me';
const HYPERLIQUID_BASE = import.meta.env.VITE_HYPERLIQUID_API_URL || 'https://api.hyperliquid.xyz';
const NEWS_API_URL = import.meta.env.VITE_NEWS_API_URL || 'https://api.rss2json.com/v1/api.json?rss_url=https://cointelegraph.com/rss';

// Mapping coin symbols to CoinGecko API IDs
const COIN_MAP = {
  'BTC': 'bitcoin',
  'ETH': 'ethereum',
  'SOL': 'solana',
  'LINK': 'chainlink',
  'AVAX': 'avalanche-2',
  'NEAR': 'near',
  'BAT': 'basic-attention-token'
};

// Helper to determine sentiment and related coins from title/desc
const processRssNews = (rssItems) => {
  if (!Array.isArray(rssItems)) return [];
  return rssItems.map((item, idx) => {
    const titleLower = item.title.toLowerCase();
    const descLower = (item.description || '').toLowerCase();
    
    const relatedCoins = [];
    if (titleLower.includes('bitcoin') || titleLower.includes('btc')) relatedCoins.push('BTC');
    if (titleLower.includes('ethereum') || titleLower.includes('eth')) relatedCoins.push('ETH');
    if (titleLower.includes('solana') || titleLower.includes('sol')) relatedCoins.push('SOL');
    if (titleLower.includes('chainlink') || titleLower.includes('link')) relatedCoins.push('LINK');
    
    if (relatedCoins.length === 0) {
      relatedCoins.push('BTC');
    }

    let sentiment = 'neutral';
    const positiveKeywords = ['bullish', 'approve', 'rise', 'rises', 'up', 'gain', 'gains', 'high', 'surge', 'surges', 'green'];
    const negativeKeywords = ['bearish', 'investigate', 'drop', 'drops', 'down', 'loss', 'losses', 'low', 'fall', 'falls', 'red', 'hack', 'manipulation', 'lawsuit'];

    const hasPositive = positiveKeywords.some(kw => titleLower.includes(kw) || descLower.includes(kw));
    const hasNegative = negativeKeywords.some(kw => titleLower.includes(kw) || descLower.includes(kw));

    if (hasPositive && !hasNegative) sentiment = 'positive';
    else if (hasNegative && !hasPositive) sentiment = 'negative';

    let cleanedDesc = item.description || '';
    cleanedDesc = cleanedDesc.replace(/<[^>]*>/g, '').trim();
    if (cleanedDesc.length > 180) {
      cleanedDesc = cleanedDesc.substring(0, 180) + '...';
    }

    return {
      id: item.guid || idx,
      title: item.title,
      source: item.author ? item.author.replace('Cointelegraph by ', '') : 'Cointelegraph',
      time: new Date(item.pubDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      relatedCoins,
      sentiment,
      desc: cleanedDesc || item.title
    };
  });
};

export const apiService = {
  // 1. Get Overview Data (combined tickers, charts, news, feargreed)
  async getOverviewData() {
    try {
      // CoinGecko Markets for pricing and sparklines
      const cgRes = await fetch(
        `${COINGECKO_BASE}/coins/markets?vs_currency=usd&ids=${Object.values(COIN_MAP).join(',')}&order=market_cap_desc&sparkline=true`
      );
      if (!cgRes.ok) throw new Error('CoinGecko fetch failed');
      const cgData = await cgRes.json();

      // Alternative.me for Fear & Greed Index
      const fngRes = await fetch(`${ALTERNATIVE_BASE}/fng/`);
      let fngData = { value: 50, label: 'Neutral' };
      if (fngRes.ok) {
        const fngJson = await fngRes.json();
        if (fngJson.data && fngJson.data[0]) {
          const val = parseInt(fngJson.data[0].value, 10);
          fngData = {
            value: val,
            label: fngJson.data[0].value_classification
          };
        }
      }

      // RSS News Feed
      const newsRes = await fetch(NEWS_API_URL);
      let latestNews = [];
      if (newsRes.ok) {
        const newsJson = await newsRes.json();
        if (newsJson.items && newsJson.items.length > 0) {
          const processed = processRssNews(newsJson.items);
          latestNews = processed.slice(0, 3).map(item => ({
            id: item.id,
            title: item.title,
            source: item.source,
            time: item.time
          }));
        }
      }

      // Map API response
      const tickers = Object.keys(COIN_MAP).map(symbol => {
        const match = cgData.find(c => c.id === COIN_MAP[symbol]);
        return {
          symbol,
          name: symbol === 'BTC' ? 'Bitcoin' : symbol === 'ETH' ? 'Ethereum' : symbol === 'SOL' ? 'Solana' : symbol === 'LINK' ? 'Chainlink' : symbol === 'AVAX' ? 'Avalanche' : symbol === 'NEAR' ? 'Near Protocol' : 'Basic Att. Token',
          price: match ? match.current_price : 0,
          change24h: match ? (match.price_change_percentage_24h_in_currency || match.price_change_percentage_24h || 0) : 0
        };
      });

      const miniCharts = ['BTC', 'ETH'].map(symbol => {
        const match = cgData.find(c => c.id === COIN_MAP[symbol]);
        let points = [0, 0, 0, 0, 0, 0, 0, 0];
        if (match && match.sparkline_in_7d && match.sparkline_in_7d.price) {
          const prices = match.sparkline_in_7d.price;
          const step = Math.max(1, Math.floor(prices.length / 8));
          points = [];
          for (let i = 0; i < prices.length; i += step) {
            points.push(prices[i]);
            if (points.length >= 8) break;
          }
        }
        return { symbol, points };
      });

      return {
        tickers,
        miniCharts,
        latestNews,
        fearGreedIndex: fngData,
        portfolioSummary: { totalValue: 0, pnl24h: 0 },
        whaleAlerts: []
      };
    } catch (err) {
      console.error('Overview API failed:', err);
      // Return empty defaults to prevent app crash
      return {
        tickers: Object.keys(COIN_MAP).map(s => ({ symbol: s, name: s, price: 0, change24h: 0 })),
        miniCharts: ['BTC', 'ETH'].map(s => ({ symbol: s, points: [0,0,0,0,0,0,0,0] })),
        latestNews: [],
        fearGreedIndex: { value: 50, label: 'Neutral' },
        portfolioSummary: { totalValue: 0, pnl24h: 0 },
        whaleAlerts: []
      };
    }
  },

  // 2. Get Watchlist and global market stats
  async getMarketStats() {
    try {
      const cgRes = await fetch(
        `${COINGECKO_BASE}/coins/markets?vs_currency=usd&ids=${Object.values(COIN_MAP).join(',')}&order=market_cap_desc`
      );
      if (!cgRes.ok) throw new Error('CoinGecko watchlist fetch failed');
      const cgData = await cgRes.json();

      const watchlist = Object.keys(COIN_MAP).map(symbol => {
        const match = cgData.find(c => c.id === COIN_MAP[symbol]);
        return {
          symbol,
          name: symbol === 'BTC' ? 'Bitcoin' : symbol === 'ETH' ? 'Ethereum' : symbol === 'SOL' ? 'Solana' : symbol === 'LINK' ? 'Chainlink' : symbol === 'AVAX' ? 'Avalanche' : symbol === 'NEAR' ? 'Near Protocol' : 'Basic Att. Token',
          price: match ? match.current_price : 0,
          change24h: match ? (match.price_change_percentage_24h || 0) : 0,
          volume24h: match ? (match.total_volume >= 1e9 ? `${(match.total_volume / 1e9).toFixed(1)}B` : `${(match.total_volume / 1e6).toFixed(1)}M`) : '0'
        };
      });

      const globalRes = await fetch(`${COINGECKO_BASE}/global`);
      let globalStats = { totalMarketCap: '0.00T', btcDominance: '0.0%', ethDominance: '0.0%', volume24h: '0.0B' };
      if (globalRes.ok) {
        const gJson = await globalRes.json();
        if (gJson.data) {
          const d = gJson.data;
          globalStats = {
            totalMarketCap: d.total_market_cap?.usd >= 1e12 
              ? `${(d.total_market_cap.usd / 1e12).toFixed(2)}T` 
              : `${(d.total_market_cap.usd / 1e9).toFixed(1)}B`,
            btcDominance: `${(d.market_cap_percentage?.btc || 51.4).toFixed(1)}%`,
            ethDominance: `${(d.market_cap_percentage?.eth || 17.1).toFixed(1)}%`,
            volume24h: d.total_volume?.usd >= 1e9 
              ? `${(d.total_volume.usd / 1e9).toFixed(1)}B` 
              : `${(d.total_volume.usd / 1e6).toFixed(1)}M`
          };
        }
      }

      return { watchlist, globalStats };
    } catch (err) {
      console.error('Market Stats API failed:', err);
      return {
        watchlist: Object.keys(COIN_MAP).map(s => ({ symbol: s, name: s, price: 0, change24h: 0, volume24h: '0' })),
        globalStats: { totalMarketCap: '0.00T', btcDominance: '0.0%', ethDominance: '0.0%', volume24h: '0.0B' }
      };
    }
  },

  // 3. Get Candlesticks data for selected coin
  async getCandles(symbol) {
    try {
      const id = COIN_MAP[symbol] || 'bitcoin';
      const ohlcRes = await fetch(
        `${COINGECKO_BASE}/coins/${id}/ohlc?vs_currency=usd&days=1`
      );
      if (!ohlcRes.ok) throw new Error('CoinGecko OHLC fetch failed');
      const ohlcData = await ohlcRes.json();

      const subset = ohlcData.slice(-7);
      return subset.map((item) => ({
        time: new Date(item[0]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        open: item[1],
        high: item[2],
        low: item[3],
        close: item[4]
      }));
    } catch (err) {
      console.error('Candlestick API failed:', err);
      return [];
    }
  },

  // 4. Get News Page articles and Fear & Greed history
  async getNewsPage() {
    try {
      const fngRes = await fetch(`${ALTERNATIVE_BASE}/fng/?limit=7`);
      let fearGreedIndex = { value: 50, label: 'Neutral', history: [50, 50, 50, 50, 50, 50, 50] };
      if (fngRes.ok) {
        const fngJson = await fngRes.json();
        if (fngJson.data && fngJson.data.length > 0) {
          const val = parseInt(fngJson.data[0].value, 10);
          const history = fngJson.data.map(item => parseInt(item.value, 10)).reverse();
          fearGreedIndex = {
            value: val,
            label: fngJson.data[0].value_classification,
            history
          };
        }
      }

      const newsRes = await fetch(NEWS_API_URL);
      let articles = [];
      if (newsRes.ok) {
        const newsJson = await newsRes.json();
        if (newsJson.items && newsJson.items.length > 0) {
          articles = processRssNews(newsJson.items);
        }
      }

      return { articles, fearGreedIndex };
    } catch (err) {
      console.error('News page API failed:', err);
      return { articles: [], fearGreedIndex: { value: 50, label: 'Neutral', history: [] } };
    }
  },

  // 5. Get Onchain stats (Funding Rates, Gas Oracle, Whale alerts)
  async getOnchainData() {
    try {
      const hlRes = await fetch(`${HYPERLIQUID_BASE}/info`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'metaAndAssetCtxs' })
      });
      let fundingRates = [];
      if (hlRes.ok) {
        const hlData = await hlRes.json();
        if (Array.isArray(hlData) && hlData.length >= 2) {
          const universe = hlData[0].universe || [];
          const assetCtxs = hlData[1] || [];
          const targetSymbols = ['BTC', 'ETH', 'SOL', 'LINK'];
          const matched = [];

          universe.forEach((coin, idx) => {
            if (targetSymbols.includes(coin.name.toUpperCase())) {
              const ctx = assetCtxs[idx];
              if (ctx) {
                const hourlyRate = parseFloat(ctx.funding);
                const oiVal = parseFloat(ctx.openInterest);
                matched.push({
                  symbol: coin.name.toUpperCase(),
                  rate: hourlyRate,
                  openInterest: oiVal >= 1e6
                    ? `${(oiVal / 1e6).toFixed(1)}M`
                    : oiVal.toLocaleString(undefined, { maximumFractionDigits: 1 })
                });
              }
            }
          });

          if (matched.length > 0) {
            fundingRates = matched;
          }
        }
      }

      let gasTracker = { low: 0, medium: 0, high: 0, unit: 'gwei' };
      const etherscanKey = import.meta.env.VITE_ETHERSCAN_API_KEY;
      if (etherscanKey) {
        const gasRes = await fetch(`https://api.etherscan.io/api?module=gastracker&action=gasoracle&apikey=${etherscanKey}`);
        if (gasRes.ok) {
          const gasJson = await gasRes.json();
          if (gasJson.result) {
            const r = gasJson.result;
            gasTracker = {
              low: parseInt(r.SafeGasPrice, 10),
              medium: parseInt(r.ProposeGasPrice, 10),
              high: parseInt(r.FastGasPrice, 10),
              unit: 'gwei'
            };
          }
        }
      }

      return {
        whaleAlerts: [],
        gasTracker,
        fundingRates
      };
    } catch (err) {
      console.error('Onchain API failed:', err);
      return { whaleAlerts: [], gasTracker: { low: 0, medium: 0, high: 0, unit: 'gwei' }, fundingRates: [] };
    }
  },

  // 6. Get Screener Table Coins
  async getScreenerData() {
    try {
      const cgRes = await fetch(
        `${COINGECKO_BASE}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1`
      );
      if (!cgRes.ok) throw new Error('CoinGecko markets fetch failed');
      const cgData = await cgRes.json();

      const coins = cgData.map(c => {
        let category = 'Layer 1';
        if (['usdt', 'usdc'].includes(c.symbol.toLowerCase())) category = 'Stablecoin';
        else if (['uni', 'aave', 'link', 'maker'].includes(c.symbol.toLowerCase())) category = 'DeFi';

        return {
          symbol: c.symbol.toUpperCase(),
          name: c.name,
          marketCap: c.market_cap >= 1e12 
            ? `${(c.market_cap / 1e12).toFixed(2)}T` 
            : `${(c.market_cap / 1e9).toFixed(1)}B`,
          volume24h: c.total_volume >= 1e9 
            ? `${(c.total_volume / 1e9).toFixed(1)}B` 
            : `${(c.total_volume / 1e6).toFixed(1)}M`,
          change24h: c.price_change_percentage_24h || 0,
          category
        };
      });

      return { coins };
    } catch (err) {
      console.error('Screener API failed:', err);
      return { coins: [] };
    }
  }
};
