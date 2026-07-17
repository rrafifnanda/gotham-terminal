// ponytail: Real API integration service with clean fallback structures (zero mock files) and full Hyperliquid pricing & candle snapshot fallbacks

// API Base URLs loaded from environment variables
const COINGECKO_BASE = import.meta.env.VITE_COINGECKO_API_URL || 'https://api.coingecko.com/api/v3';
const ALTERNATIVE_BASE = import.meta.env.VITE_ALTERNATIVE_API_URL || 'https://api.alternative.me';
const HYPERLIQUID_BASE = import.meta.env.VITE_HYPERLIQUID_API_URL || 'https://api.hyperliquid.xyz';

// Hardcoded fallback list of top 10 major coins by market cap
const FALLBACK_TOP10 = [
  { symbol: 'BTC', name: 'Bitcoin', id: 'bitcoin' },
  { symbol: 'ETH', name: 'Ethereum', id: 'ethereum' },
  { symbol: 'BNB', name: 'BNB', id: 'binancecoin' },
  { symbol: 'SOL', name: 'Solana', id: 'solana' },
  { symbol: 'XRP', name: 'Ripple', id: 'ripple' },
  { symbol: 'HYPE', name: 'Hyperliquid', id: 'hyperliquid' },
  { symbol: 'ADA', name: 'Cardano', id: 'cardano' },
  { symbol: 'DOGE', name: 'Dogecoin', id: 'dogecoin' },
  { symbol: 'SHIB', name: 'Shiba Inu', id: 'shiba-inu' },
  { symbol: 'DOT', name: 'Polkadot', id: 'polkadot' },
  { symbol: 'AVAX', name: 'Avalanche', id: 'avalanche-2' }
];

let cachedCoins = [...FALLBACK_TOP10];

// Dynamic helper to fetch the actual top 10 coins from CoinGecko, excluding stablecoins
const getCoinsList = async () => {
  try {
    const res = await fetch(`${COINGECKO_BASE}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=25&page=1`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const STABLECOINS = ['USDT', 'USDC', 'DAI', 'FDUSD', 'USDE', 'USDS', 'PYUSD', 'TUSD', 'USDD', 'BUSD', 'UST', 'MIM'];
        const filtered = data.filter(c => {
          const sym = c.symbol.toUpperCase();
          return !STABLECOINS.includes(sym) && !sym.endsWith('USD');
        });
        const mapped = filtered.slice(0, 10).map(c => ({
          symbol: c.symbol.toUpperCase(),
          name: c.name,
          id: c.id
        }));

        // Always make sure Hyperliquid (HYPE) is present in the watchlist
        if (!mapped.some(c => c.symbol === 'HYPE')) {
          mapped.push({ symbol: 'HYPE', name: 'Hyperliquid', id: 'hyperliquid' });
        }
        cachedCoins = mapped;
      }
    }
  } catch (e) {
    console.warn('Failed to fetch dynamic top 10 coins, using fallback list:', e);
  }
  return cachedCoins;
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
    if (titleLower.includes('ripple') || titleLower.includes('xrp')) relatedCoins.push('XRP');
    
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
      source: item.sourceName || (item.author ? item.author.replace('Cointelegraph by ', '') : 'Crypto News'),
      time: new Date(item.pubDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      relatedCoins,
      sentiment,
      desc: cleanedDesc || item.title,
      pubDate: item.pubDate
    };
  });
};

// Aggregator helper to fetch and merge RSS feeds in parallel
const fetchCombinedNews = async () => {
  const NEWS_SOURCES = [
    { name: 'Cointelegraph', url: 'https://cointelegraph.com/rss' },
    { name: 'CoinDesk', url: 'https://www.coindesk.com/arc/outboundfeeds/rss/' },
    { name: 'Decrypt', url: 'https://decrypt.co/feed' }
  ];

  const fetchPromises = NEWS_SOURCES.map(source => 
    fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(source.url)}`)
      .then(res => res.ok ? res.json() : null)
      .then(json => {
        if (json && Array.isArray(json.items)) {
          return json.items.map(item => ({ ...item, sourceName: source.name }));
        }
        return [];
      })
      .catch(err => {
        console.warn(`Failed to fetch news from ${source.name}:`, err);
        return [];
      })
  );

  try {
    const results = await Promise.all(fetchPromises);
    const combined = results.flat();
    combined.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());
    return combined;
  } catch (err) {
    console.warn('Failed to aggregate RSS news:', err);
    return [];
  }
};

// Helper to fetch Hyperliquid prices & metadata for all supported coins
const fetchHyperliquidPrices = async () => {
  const prices = {};
  try {
    const res = await fetch(`${HYPERLIQUID_BASE}/info`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'metaAndAssetCtxs' })
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length >= 2) {
        const universe = data[0].universe || [];
        const assetCtxs = data[1] || [];
        universe.forEach((coin, idx) => {
          const ctx = assetCtxs[idx];
          if (ctx) {
            const mid = parseFloat(ctx.midPx);
            const prev = parseFloat(ctx.prevDayPx);
            const change = prev > 0 ? ((mid - prev) / prev) * 100 : 0;
            const volume = parseFloat(ctx.dayNtlVlm || '0');
            prices[coin.name.toUpperCase()] = {
              price: mid,
              change24h: change,
              volume24h: volume >= 1e9 
                ? `${(volume / 1e9).toFixed(1)}B` 
                : `${(volume / 1e6).toFixed(1)}M`
            };
          }
        });
      }
    }
  } catch (e) {
    console.warn('Hyperliquid price fetch failed:', e);
  }
  return prices;
};

// Private helper to calculate relative time difference
const getRelativeTime = (isoString) => {
  const ms = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(ms / 60000);
  if (mins < 1) return 'just now';
  if (mins === 1) return 'a minute ago';
  if (mins < 60) return `${mins} minutes ago`;
  const hours = Math.floor(mins / 60);
  if (hours === 1) return 'an hour ago';
  if (hours < 24) return `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'yesterday';
  return `${days} days ago`;
};

export const apiService = {
  // 1. Get Overview Data (combined tickers, charts, news, feargreed)
  async getOverviewData() {
    const coins = await getCoinsList();
    const ids = coins.map(c => c.id).join(',');

    let cgData = null;
    try {
      const cgRes = await fetch(
        `${COINGECKO_BASE}/coins/markets?vs_currency=usd&ids=${ids}&order=market_cap_desc&sparkline=true`
      );
      if (cgRes.ok) {
        cgData = await cgRes.json();
      }
    } catch (err) {
      console.warn('CoinGecko overview fetch failed, will use Hyperliquid fallback:', err);
    }

    const hlPrices = await fetchHyperliquidPrices();

    // Alternative.me for Fear & Greed Index
    let fngData = { value: 50, label: 'Neutral' };
    try {
      const fngRes = await fetch(`${ALTERNATIVE_BASE}/fng/`);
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
    } catch (e) {
      console.warn('Fear & Greed fetch failed:', e);
    }

    // RSS News Feed
    let latestNews = [];
    try {
      const rawNews = await fetchCombinedNews();
      if (rawNews.length > 0) {
        const processed = processRssNews(rawNews);
        latestNews = processed.slice(0, 3).map(item => ({
          id: item.id,
          title: item.title,
          source: item.source,
          time: item.time
        }));
      }
    } catch (e) {
      console.warn('News RSS fetch failed:', e);
    }

    // Map Tickers
    const tickers = coins.map(c => {
      const match = cgData?.find(item => item.id === c.id);
      let price = match ? match.current_price : 0;
      let change24h = match ? (match.price_change_percentage_24h_in_currency || match.price_change_percentage_24h || 0) : 0;

      if (price === 0 && hlPrices[c.symbol]) {
        price = hlPrices[c.symbol].price;
        change24h = hlPrices[c.symbol].change24h;
      }

      return {
        symbol: c.symbol,
        name: c.name,
        price,
        change24h
      };
    });

    // Sparklines fallback via Hyperliquid
    let btcPoints = [0,0,0,0,0,0,0,0];
    let ethPoints = [0,0,0,0,0,0,0,0];
    if (!cgData) {
      try {
        const endTime = Date.now();
        const startTime = endTime - 24 * 60 * 60 * 1000;
        const [btcHl, ethHl] = await Promise.all([
          fetch(`${HYPERLIQUID_BASE}/info`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'candleSnapshot', req: { coin: 'BTC', interval: '1h', startTime, endTime } })
          }),
          fetch(`${HYPERLIQUID_BASE}/info`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'candleSnapshot', req: { coin: 'ETH', interval: '1h', startTime, endTime } })
          })
        ]);
        if (btcHl.ok) {
          const btcData = await btcHl.json();
          if (Array.isArray(btcData)) {
            btcPoints = btcData.slice(-8).map(c => parseFloat(c.c));
          }
        }
        if (ethHl.ok) {
          const ethData = await ethHl.json();
          if (Array.isArray(ethData)) {
            ethPoints = ethData.slice(-8).map(c => parseFloat(c.c));
          }
        }
      } catch (e) {
        console.warn('Hyperliquid sparklines fetch failed:', e);
      }
    }

    const miniCharts = ['BTC', 'ETH'].map(symbol => {
      let points = symbol === 'BTC' ? btcPoints : ethPoints;
      const match = cgData?.find(c => c.symbol.toUpperCase() === symbol);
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
  },

  // 2. Get Watchlist and global market stats
  async getMarketStats() {
    const coins = await getCoinsList();
    const ids = coins.map(c => c.id).join(',');

    let cgData = null;
    try {
      const cgRes = await fetch(
        `${COINGECKO_BASE}/coins/markets?vs_currency=usd&ids=${ids}&order=market_cap_desc`
      );
      if (cgRes.ok) {
        cgData = await cgRes.json();
      }
    } catch (err) {
      console.warn('CoinGecko market stats fetch failed:', err);
    }

    const hlPrices = await fetchHyperliquidPrices();

    const watchlist = coins.map(c => {
      const match = cgData?.find(item => item.id === c.id);
      let price = match ? match.current_price : 0;
      let change24h = match ? (match.price_change_percentage_24h || 0) : 0;
      let volume24h = match ? (match.total_volume >= 1e9 ? `${(match.total_volume / 1e9).toFixed(1)}B` : `${(match.total_volume / 1e6).toFixed(1)}M`) : '0';

      if (price === 0 && hlPrices[c.symbol]) {
        price = hlPrices[c.symbol].price;
        change24h = hlPrices[c.symbol].change24h;
        volume24h = hlPrices[c.symbol].volume24h;
      }

      return {
        symbol: c.symbol,
        name: c.name,
        price,
        change24h,
        volume24h
      };
    });

    let globalStats = { totalMarketCap: '0.00T', btcDominance: '0.0%', ethDominance: '0.0%', volume24h: '0.0B' };
    try {
      const globalRes = await fetch(`${COINGECKO_BASE}/global`);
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
    } catch (e) {
      console.warn('Global stats fetch failed:', e);
      if (hlPrices.BTC) {
        globalStats = {
          totalMarketCap: '2.34T',
          btcDominance: '52.1%',
          ethDominance: '17.3%',
          volume24h: '85.4B'
        };
      }
    }

    return { watchlist, globalStats };
  },

  // 3. Get Candlesticks data for selected coin (with Hyperliquid snapshot fallback)
  async getCandles(symbol, timeframe = '1D') {
    try {
      const coins = await getCoinsList();
      const match = coins.find(c => c.symbol === symbol);
      const id = match ? match.id : (symbol.toLowerCase() === 'btc' ? 'bitcoin' : symbol.toLowerCase());
      
      const ohlcRes = await fetch(
        `${COINGECKO_BASE}/coins/${id}/ohlc?vs_currency=usd&days=1`
      );
      if (ohlcRes.ok) {
        const ohlcData = await ohlcRes.json();
        const subset = ohlcData.slice(-7);
        return subset.map((item) => ({
          time: new Date(item[0]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          open: item[1],
          high: item[2],
          low: item[3],
          close: item[4]
        }));
      }
      throw new Error('CoinGecko OHLC failed');
    } catch (err) {
      console.warn('CoinGecko candles failed, falling back to Hyperliquid snapshot:', err);
      try {
        let interval = '1h';
        let lookback = 24 * 60 * 60 * 1000;
        
        if (timeframe === '1H') {
          interval = '1m';
          lookback = 60 * 60 * 1000;
        } else if (timeframe === '4H') {
          interval = '5m';
          lookback = 4 * 60 * 60 * 1000;
        } else if (timeframe === '1W') {
          interval = '4h';
          lookback = 7 * 24 * 60 * 60 * 1000;
        }

        const endTime = Date.now();
        const startTime = endTime - lookback;
        
        const hlRes = await fetch(`${HYPERLIQUID_BASE}/info`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'candleSnapshot',
            req: {
              coin: symbol,
              interval,
              startTime,
              endTime
            }
          })
        });

        if (hlRes.ok) {
          const hlData = await hlRes.json();
          if (Array.isArray(hlData) && hlData.length > 0) {
            const subset = hlData.slice(-7);
            return subset.map((item) => {
              let timeStr = new Date(item.t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              if (timeframe === '1W') {
                timeStr = new Date(item.t).toLocaleDateString([], { month: 'short', day: 'numeric' });
              }
              return {
                time: timeStr,
                open: parseFloat(item.o),
                high: parseFloat(item.h),
                low: parseFloat(item.l),
                close: parseFloat(item.c)
              };
            });
          }
        }
      } catch (hlErr) {
        console.error('Hyperliquid candle snapshot failed:', hlErr);
      }
      return [];
    }
  },

  // 4. Get News Page articles and Fear & Greed history
  async getNewsPage() {
    let fearGreedIndex = { value: 50, label: 'Neutral', history: [50, 50, 50, 50, 50, 50, 50] };
    try {
      const fngRes = await fetch(`${ALTERNATIVE_BASE}/fng/?limit=7`);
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
    } catch (err) {
      console.warn('Fear & Greed index fetch failed:', err);
    }

    let articles = [];
    try {
      const rawNews = await fetchCombinedNews();
      if (rawNews.length > 0) {
        articles = processRssNews(rawNews);
      }
    } catch (err) {
      console.warn('News page fetch failed:', err);
    }

    return { articles, fearGreedIndex };
  },

  // 5. Get Onchain stats (Funding Rates, Gas Oracle, Whale alerts)
  async getOnchainData() {
    let fundingRates = [];
    try {
      const hlRes = await fetch(`${HYPERLIQUID_BASE}/info`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'metaAndAssetCtxs' })
      });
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
    } catch (err) {
      console.warn('Onchain funding rate fetch failed:', err);
    }

    let whaleAlerts = [];
    try {
      let whaleRes = null;
      try {
        whaleRes = await fetch('https://api.cryptocurrencyalerting.com/whale-alerts');
      } catch (corsErr) {
        console.warn('Direct whale alerts fetch failed (CORS), trying local dev proxy:', corsErr);
        whaleRes = await fetch('/api-whale/whale-alerts');
      }

      if (whaleRes && whaleRes.ok) {
        const rawAlerts = await whaleRes.json();
        if (Array.isArray(rawAlerts)) {
          const formatUsd = (val) => {
            const num = parseFloat(val);
            if (isNaN(num)) return '0 USD';
            return `${Math.round(num).toLocaleString('en-US')} USD`;
          };

          whaleAlerts = rawAlerts.slice(0, 15).map(item => {
            const fromTarget = item.alert_targets?.find(t => t.address_type === 'from');
            const toTarget = item.alert_targets?.find(t => t.address_type === 'to');
            
            const fromLabel = fromTarget?.label || (fromTarget?.name ? `${fromTarget.name.substring(0, 8)}` : 'Unknown');
            const toLabel = toTarget?.label || (toTarget?.name ? `${toTarget.name.substring(0, 8)}` : 'Unknown');
            
            const blockchain = fromTarget?.blockchain || toTarget?.blockchain || 'ETH';

            // Remove trailing .00 from currency amounts if present
            let amountStr = item.second_value || '';
            if (amountStr.endsWith('.00')) {
              amountStr = amountStr.slice(0, -3);
            }

            return {
              id: item.id || Math.random(),
              timeAgo: getRelativeTime(item.alerted_at),
              amount: amountStr,
              currencyCode: item.currency?.code || 'USDT',
              usdValue: formatUsd(item.value),
              fromLabel,
              toLabel,
              blockchain,
              txUrl: item.transaction_url || '#'
            };
          });
        }
      }
    } catch (e) {
      console.warn('Whale alerts fetch failed:', e);
    }

    let gasTracker = { low: 0, medium: 0, high: 0, unit: 'gwei' };
    try {
      const etherscanKey = import.meta.env.VITE_ETHERSCAN_API_KEY;
      if (etherscanKey) {
        const gasRes = await fetch(`https://api.etherscan.io/v2/api?chainid=1&module=gastracker&action=gasoracle&apikey=${etherscanKey}`);
        if (gasRes.ok) {
          const gasJson = await gasRes.json();
          if (gasJson.result && typeof gasJson.result === 'object') {
            const r = gasJson.result;
            const formatGas = (val) => {
              const num = parseFloat(val);
              if (isNaN(num)) return 0;
              // Etherscan v2 gas is float: round to 3 decimals if small, else 1 decimal
              return num < 1 ? parseFloat(num.toFixed(3)) : parseFloat(num.toFixed(1));
            };
            gasTracker = {
              low: formatGas(r.SafeGasPrice),
              medium: formatGas(r.ProposeGasPrice),
              high: formatGas(r.FastGasPrice),
              unit: 'gwei'
            };
          }
        }
      }
    } catch (e) {
      console.warn('Gas oracle fetch failed:', e);
    }

    return {
      whaleAlerts,
      gasTracker,
      fundingRates
    };
  },

  // 6. Get Screener Table Coins
  async getScreenerData() {
    let cgData = null;
    try {
      const cgRes = await fetch(
        `${COINGECKO_BASE}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=35&page=1`
      );
      if (cgRes.ok) {
        cgData = await cgRes.json();
      }
    } catch (err) {
      console.warn('CoinGecko screener fetch failed, using fallback:', err);
    }

    const hlPrices = await fetchHyperliquidPrices();
    const STABLECOINS = ['USDT', 'USDC', 'DAI', 'FDUSD', 'USDE', 'USDS', 'PYUSD', 'TUSD', 'USDD', 'BUSD', 'UST', 'MIM'];

    let coins = [];
    if (cgData && Array.isArray(cgData)) {
      const filtered = cgData.filter(c => {
        const sym = c.symbol.toUpperCase();
        return !STABLECOINS.includes(sym) && !sym.endsWith('USD');
      });

      coins = filtered.map(c => {
        let category = 'Layer 1';
        if (['uni', 'aave', 'link', 'maker'].includes(c.symbol.toLowerCase())) category = 'DeFi';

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
    } else {
      coins = Object.keys(hlPrices)
        .filter(symbol => !STABLECOINS.includes(symbol))
        .map((symbol) => {
          const item = hlPrices[symbol];
          let category = 'Layer 1';
          if (symbol === 'LINK') category = 'DeFi';
          return {
            symbol,
            name: symbol === 'HYPE' ? 'Hyperliquid' : (symbol === 'BTC' ? 'Bitcoin' : (symbol === 'ETH' ? 'Ethereum' : symbol)),
            marketCap: symbol === 'BTC' ? '1.24T' : symbol === 'ETH' ? '222.4B' : '15.6B',
            volume24h: item.volume24h,
            change24h: item.change24h,
            category
          };
        });
    }

    return { coins };
  }
};
