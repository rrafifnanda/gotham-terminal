import React, { useState, useEffect, memo } from 'react';
import './MarketPanel.css';
import { apiService } from '../../services/apiService';

// Reusable iframe-based TradingView Chart Widget Component
const TradingViewWidget = memo(({ symbol, timeframe }) => {
  // Map custom ticker symbols to TradingView Binance feed (or Bybit for HYPE)
  const tvSymbol = symbol === 'BAT' ? 'BINANCE:BATUSDT' : symbol === 'HYPE' ? 'BYBIT:HYPEUSDT' : `BINANCE:${symbol}USDT`;
  const tvInterval = timeframe === '1H' ? '60' : timeframe === '4H' ? '240' : timeframe === '1D' ? 'D' : 'W';

  const iframeSrc = `https://s.tradingview.com/widgetembed/?symbol=${encodeURIComponent(tvSymbol)}&interval=${tvInterval}&theme=dark&style=1&timezone=Etc%2FUTC&studies=%5B%5D&hideideas=1&hidesidetoolbar=1&symboledit=0&saveimage=0&locale=en&hidetoptoolbar=1`;

  return (
    <iframe
      title={`TradingView Chart for ${symbol}`}
      src={iframeSrc}
      width="100%"
      height="100%"
      style={{ border: 'none', display: 'block', background: '#131722' }}
      allowFullScreen
    />
  );
});

export default function MarketPanel() {
  const [watchlist, setWatchlist] = useState(null);
  const [globalStats, setGlobalStats] = useState(null);
  const [selectedCoin, setSelectedCoin] = useState(null);
  const [timeframe, setTimeframe] = useState('1D');

  // Load watchlist & global stats
  useEffect(() => {
    let active = true;
    const fetchStats = async () => {
      const res = await apiService.getMarketStats();
      if (active) {
        setWatchlist(res.watchlist);
        setGlobalStats(res.globalStats);
        // Keep selectedCoin details updated
        const currentSymbol = selectedCoin ? selectedCoin.symbol : res.watchlist[0].symbol;
        const match = res.watchlist.find(c => c.symbol === currentSymbol);
        setSelectedCoin(match || res.watchlist[0]);
      }
    };
    fetchStats();
    const interval = setInterval(fetchStats, 15000);
    return () => {
      active = false;
      clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCoin?.symbol]);

  const handleSelectCoin = (coin) => {
    setSelectedCoin(coin);
  };

  if (!watchlist || !globalStats || !selectedCoin) {
    return (
      <div className="panel-loading font-mono">
        <div className="panel-loading-spinner"></div>
        <span>RETRIEVING ORDER BOOK & CANDLESTICKS...</span>
      </div>
    );
  }

  return (
    <div className="market-panel">
      {/* Global Market Stats Row */}
      <div className="market-global-banner font-mono">
        <div>GLOBAL CAP: <span>{globalStats.totalMarketCap}</span></div>
        <div>24H VOLUME: <span>{globalStats.volume24h}</span></div>
        <div>BTC DOMINANCE: <span>{globalStats.btcDominance}</span></div>
        <div>ETH DOMINANCE: <span>{globalStats.ethDominance}</span></div>
      </div>

      <div className="market-workspace">
        {/* Left Side: Watchlist Table */}
        <div className="watchlist-col">
          <div className="panel-header-row">
            <h3 className="panel-title font-heading">Market Watchlist</h3>
          </div>
          <div className="watchlist-table-wrapper">
            <table className="watchlist-table">
              <thead>
                <tr>
                  <th>Asset</th>
                  <th>Price</th>
                  <th>Chg %</th>
                </tr>
              </thead>
              <tbody>
                {watchlist.map((coin, index) => (
                  <tr 
                    key={index} 
                    className={`coin-row ${selectedCoin.symbol === coin.symbol ? 'selected' : ''}`}
                    onClick={() => handleSelectCoin(coin)}
                  >
                    <td>
                      <div className="coin-info">
                        <span className="coin-symbol font-heading">{coin.symbol}</span>
                        <span className="coin-name">{coin.name}</span>
                      </div>
                    </td>
                    <td className="font-mono">${coin.price.toLocaleString(undefined, {minimumFractionDigits: coin.price < 1 ? 3 : 2})}</td>
                    <td className={`font-mono ${coin.change24h >= 0 ? 'up' : 'down'}`}>
                      {coin.change24h >= 0 ? '+' : ''}{coin.change24h.toFixed(2)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Side: TradingView Candlestick Chart */}
        <div className="chart-col">
          <div className="chart-header">
            <div className="coin-details">
              <span className="active-symbol font-heading">{selectedCoin.symbol}/USDT</span>
              <span className="active-name">{selectedCoin.name}</span>
              <span className="active-price font-mono">${selectedCoin.price.toLocaleString(undefined, {minimumFractionDigits: selectedCoin.price < 1 ? 3 : 2})}</span>
              <span className={`active-change font-mono ${selectedCoin.change24h >= 0 ? 'up' : 'down'}`}>
                ({selectedCoin.change24h >= 0 ? '+' : ''}{selectedCoin.change24h.toFixed(2)}%)
              </span>
            </div>
            
            {/* Timeframe Toggles */}
            <div className="timeframe-toggles font-heading">
              {['1H', '4H', '1D', '1W'].map((tf) => (
                <button 
                  key={tf} 
                  onClick={() => setTimeframe(tf)}
                  className={`tf-btn ${timeframe === tf ? 'active' : ''}`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          {/* TradingView Widget Wrapper */}
          <div className="candle-chart-wrapper" style={{ height: '400px' }}>
            <TradingViewWidget symbol={selectedCoin.symbol} timeframe={timeframe} />
          </div>
        </div>

      </div>
    </div>
  );
}
