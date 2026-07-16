// ponytail: Real CORS-friendly API integration service with robust mock data fallbacks
import { mockOverview } from '../mock/mockOverview';
import { mockMarket } from '../mock/mockMarket';
import { mockNews } from '../mock/mockNews';
import { mockOnchain } from '../mock/mockOnchain';
import { mockScreener } from '../mock/mockScreener';

// API Base URLs loaded from environment variables (CORS-friendly public APIs)
const CCDATA_BASE = import.meta.env.VITE_CCDATA_API_URL || 'https://min-api.cryptocompare.com';
const ALTERNATIVE_BASE = import.meta.env.VITE_ALTERNATIVE_API_URL || 'https://api.alternative.me';
const HYPERLIQUID_BASE = import.meta.env.VITE_HYPERLIQUID_API_URL || 'https://api.hyperliquid.xyz';
const COINCAP_BASE = import.meta.env.VITE_COINCAP_API_URL || 'https://api.coincap.io';

export const apiService = {
  // 1. Get Overview Data (tickers, sparklines, news, feargreed)
  async getOverviewData() {
    try {
      // CCData Multi-price endpoint
      const priceRes = await fetch(
        `${CCDATA_BASE}/data/pricemultifull?fsyms=BTC,ETH,SOL,LINK,AVAX,NEAR,BAT&tsyms=USD`
      );
      if (!priceRes.ok) throw new Error('CryptoCompare price fetch failed');
      const priceData = await priceRes.json();

      // Fetch sparkline points for BTC and ETH
      const sparklines = {};
      const symbols = ['BTC', 'ETH'];
      for (const sym of symbols) {
        try {
          const histRes = await fetch(`${CCDATA_BASE}/data/v2/histohour?fsym=${sym}&tsym=USD&limit=8`);
          if (histRes.ok) {
            const histData = await histRes.json();
            if (histData.Data && histData.Data.Data) {
              sparklines[sym] = histData.Data.Data.map(item => item.close);
            }
          }
        } catch (e) {
          console.warn(`Failed to fetch sparkline for ${sym}:`, e);
        }
      }

      // Alternative.me for Fear & Greed Index
      const fngRes = await fetch(`${ALTERNATIVE_BASE}/fng/`);
      let fngData = mockOverview.fearGreedIndex;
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

      // CCData (CryptoCompare) News
      const newsRes = await fetch(`${CCDATA_BASE}/data/v2/news/?lang=EN`);
      let latestNews = mockOverview.latestNews;
      if (newsRes.ok) {
        const newsJson = await newsRes.json();
        if (newsJson.Data && newsJson.Data.length > 0) {
          latestNews = newsJson.Data.slice(0, 3).map((item) => ({
            id: item.id,
            title: item.title,
            source: item.source_info?.name || 'CCData',
            time: new Date(item.published_on * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }));
        }
      }

      // Map API response to mockOverview format
      const tickers = mockOverview.tickers.map(item => {
        const match = priceData.RAW && priceData.RAW[item.symbol] && priceData.RAW[item.symbol].USD;
        if (match) {
          return {
            ...item,
            price: match.PRICE,
            change24h: match.CHANGEPCT24HOUR || 0
          };
        }
        return item;
      });

      const miniCharts = mockOverview.miniCharts.map(chart => {
        if (sparklines[chart.symbol]) {
          return { ...chart, points: sparklines[chart.symbol] };
        }
        return chart;
      });

      return {
        tickers,
        miniCharts,
        latestNews,
        fearGreedIndex: fngData,
        portfolioSummary: mockOverview.portfolioSummary,
        whaleAlerts: mockOverview.whaleAlerts
      };
    } catch (err) {
      console.warn('Overview API failed, falling back to mock:', err);
      return mockOverview;
    }
  },

  // 2. Get Watchlist and global market stats
  async getMarketStats() {
    try {
      // CCData Multi-price endpoint
      const priceRes = await fetch(
        `${CCDATA_BASE}/data/pricemultifull?fsyms=BTC,ETH,SOL,LINK,AVAX,NEAR,BAT&tsyms=USD`
      );
      if (!priceRes.ok) throw new Error('CryptoCompare watchlist fetch failed');
      const priceData = await priceRes.json();

      const watchlist = mockMarket.watchlist.map(item => {
        const match = priceData.RAW && priceData.RAW[item.symbol] && priceData.RAW[item.symbol].USD;
        if (match) {
          return {
            ...item,
            price: match.PRICE,
            change24h: match.CHANGEPCT24HOUR || 0,
            volume24h: match.VOLUME24HOURTO >= 1e9 
              ? `${(match.VOLUME24HOURTO / 1e9).toFixed(1)}B` 
              : `${(match.VOLUME24HOURTO / 1e6).toFixed(1)}M`
          };
        }
        return item;
      });

      // Fetch global dominance/stats from CoinCap (CORS-friendly)
      const globalRes = await fetch(`${COINCAP_BASE}/v2/global-markets`);
      let globalStats = mockMarket.globalStats;
      if (globalRes.ok) {
        const gJson = await globalRes.json();
        if (gJson.data) {
          const d = gJson.data;
          const cap = parseFloat(d.totalMarketCap);
          const vol = parseFloat(d.totalVolume24h);
          globalStats = {
            totalMarketCap: cap >= 1e12 
              ? `${(cap / 1e12).toFixed(2)}T` 
              : `${(cap / 1e9).toFixed(1)}B`,
            btcDominance: `${parseFloat(d.btcDominance).toFixed(1)}%`,
            ethDominance: `${parseFloat(d.ethDominance).toFixed(1)}%`,
            volume24h: vol >= 1e9 
              ? `${(vol / 1e9).toFixed(1)}B` 
              : `${(vol / 1e6).toFixed(1)}M`
          };
        }
      }

      return { watchlist, globalStats };
    } catch (err) {
      console.warn('Market Stats API failed, falling back to mock:', err);
      return { watchlist: mockMarket.watchlist, globalStats: mockMarket.globalStats };
    }
  },

  // 3. Get Candlesticks data for selected coin
  async getCandles(symbol) {
    try {
      const histRes = await fetch(
        `${CCDATA_BASE}/data/v2/histohour?fsym=${symbol}&tsym=USD&limit=7`
      );
      if (!histRes.ok) throw new Error('CryptoCompare histohour fetch failed');
      const histData = await histRes.json();

      if (histData.Data && histData.Data.Data) {
        const candles = histData.Data.Data.map((item) => ({
          time: new Date(item.time * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          open: item.open,
          high: item.high,
          low: item.low,
          close: item.close
        }));
        return candles;
      }
      throw new Error('Invalid historical candles data format');
    } catch (err) {
      console.warn('Candlestick API failed, falling back to mock:', err);
      return mockMarket.chartData.candles;
    }
  },

  // 4. Get News Page articles and Fear & Greed history
  async getNewsPage() {
    try {
      // Alternative.me with limit=7 for history
      const fngRes = await fetch(`${ALTERNATIVE_BASE}/fng/?limit=7`);
      let fearGreedIndex = mockNews.fearGreedIndex;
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

      // CCData News Feed
      const newsRes = await fetch(`${CCDATA_BASE}/data/v2/news/?lang=EN`);
      let articles = mockNews.articles;
      if (newsRes.ok) {
        const newsJson = await newsRes.json();
        if (newsJson.Data && newsJson.Data.length > 0) {
          articles = newsJson.Data.slice(0, 10).map((item, idx) => {
            let sentiment = 'neutral';
            if (item.body.toLowerCase().includes('bullish') || item.title.toLowerCase().includes('approve') || item.title.toLowerCase().includes('rise')) {
              sentiment = 'positive';
            } else if (item.body.toLowerCase().includes('bearish') || item.title.toLowerCase().includes('investigate') || item.title.toLowerCase().includes('drop')) {
              sentiment = 'negative';
            }
            return {
              id: item.id || idx,
              title: item.title,
              source: item.source_info?.name || 'CCData',
              time: new Date(item.published_on * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              relatedCoins: item.tags ? item.tags.split('|').slice(0, 2) : [],
              sentiment,
              desc: item.body.length > 180 ? item.body.substring(0, 180) + '...' : item.body
            };
          });
        }
      }

      return { articles, fearGreedIndex };
    } catch (err) {
      console.warn('News page API failed, falling back to mock:', err);
      return mockNews;
    }
  },

  // 5. Get Onchain stats (Funding Rates, Gas Oracle, Whale alerts)
  async getOnchainData() {
    try {
      // Hyperliquid Futures metadata & asset contexts
      const hlRes = await fetch(`${HYPERLIQUID_BASE}/info`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'metaAndAssetCtxs' })
      });
      let fundingRates = mockOnchain.fundingRates;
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

      // Etherscan Gas oracle (if API key provided)
      let gasTracker = mockOnchain.gasTracker;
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
        whaleAlerts: mockOnchain.whaleAlerts,
        gasTracker,
        fundingRates
      };
    } catch (err) {
      console.warn('Onchain API failed, falling back to mock:', err);
      return mockOnchain;
    }
  },

  // 6. Get Screener Table Coins
  async getScreenerData() {
    try {
      // CCData price list for screener coins (up to 15 coins)
      const symbols = ['BTC', 'ETH', 'USDT', 'USDC', 'SOL', 'LINK', 'AVAX', 'NEAR', 'BAT', 'UNI', 'AAVE', 'OP', 'ARB'];
      const priceRes = await fetch(
        `${CCDATA_BASE}/data/pricemultifull?fsyms=${symbols.join(',')}&tsyms=USD`
      );
      if (!priceRes.ok) throw new Error('CryptoCompare screener fetch failed');
      const priceData = await priceRes.json();

      const coins = symbols.map(sym => {
        const match = priceData.RAW && priceData.RAW[sym] && priceData.RAW[sym].USD;
        let category = 'Layer 1';
        if (['USDT', 'USDC'].includes(sym)) category = 'Stablecoin';
        else if (['UNI', 'AAVE', 'LINK'].includes(sym)) category = 'DeFi';

        const capVal = match ? match.MKTCAP : 0;
        const volVal = match ? match.VOLUME24HOURTO : 0;

        return {
          symbol: sym,
          name: sym === 'BTC' ? 'Bitcoin' : sym === 'ETH' ? 'Ethereum' : sym === 'USDT' ? 'Tether' : sym === 'USDC' ? 'USD Coin' : sym === 'SOL' ? 'Solana' : sym === 'LINK' ? 'Chainlink' : sym === 'AVAX' ? 'Avalanche' : sym === 'NEAR' ? 'Near Protocol' : sym === 'BAT' ? 'Basic Att. Token' : sym === 'UNI' ? 'Uniswap' : sym === 'AAVE' ? 'Aave' : sym === 'OP' ? 'Optimism' : 'Arbitrum',
          marketCap: capVal >= 1e9 
            ? `${(capVal / 1e9).toFixed(1)}B` 
            : `${(capVal / 1e6).toFixed(1)}M`,
          volume24h: volVal >= 1e9 
            ? `${(volVal / 1e9).toFixed(1)}B` 
            : `${(volVal / 1e6).toFixed(1)}M`,
          change24h: match ? match.CHANGEPCT24HOUR : 0,
          category
        };
      });

      return { coins };
    } catch (err) {
      console.warn('Screener API failed, falling back to mock:', err);
      return mockScreener;
    }
  }
};
