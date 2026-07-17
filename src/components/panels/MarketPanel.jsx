import React, { useState, useEffect } from 'react';
import './MarketPanel.css';
import { apiService } from '../../services/apiService';

export default function MarketPanel() {
  const [watchlist, setWatchlist] = useState(null);
  const [globalStats, setGlobalStats] = useState(null);
  const [candles, setCandles] = useState(null);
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

  // Load candles when symbol or timeframe changes
  useEffect(() => {
    if (!selectedCoin) return;
    let active = true;
    const fetchCandles = async () => {
      const data = await apiService.getCandles(selectedCoin.symbol, timeframe);
      if (active) {
        setCandles(data);
      }
    };
    fetchCandles();
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCoin?.symbol, timeframe]);

  const handleSelectCoin = (coin) => {
    setSelectedCoin(coin);
  };

  if (!watchlist || !globalStats || !candles || !selectedCoin) {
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
        <div className="stat-item">GLOBAL CAP: <span>{globalStats.totalMarketCap}</span></div>
        <div className="stat-item">24H VOLUME: <span>{globalStats.volume24h}</span></div>
        <div className="stat-item">BTC DOMINANCE: <span>{globalStats.btcDominance}</span></div>
        <div className="stat-item">ETH DOMINANCE: <span>{globalStats.ethDominance}</span></div>
      </div>

      <div className="market-workspace">
        
        {/* Left Side: Watchlist Column */}
        <div className="watchlist-col">
          <h3 className="panel-title font-heading">Watchlist</h3>
          <div className="watchlist-table-wrapper">
            <table className="watchlist-table">
              <thead>
                <tr className="font-heading">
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

        {/* Right Side: Interactive Candlestick Chart */}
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

          {/* SVG Candlestick Graphic */}
          <div className="candle-chart-wrapper">
            <svg viewBox="0 0 500 220" className="candlestick-svg">
              {/* Grid Lines */}
              <line x1="0" y1="50" x2="500" y2="50" stroke="#1d1d22" strokeDasharray="2" />
              <line x1="0" y1="100" x2="500" y2="100" stroke="#1d1d22" strokeDasharray="2" />
              <line x1="0" y1="150" x2="500" y2="150" stroke="#1d1d22" strokeDasharray="2" />
              <line x1="0" y1="200" x2="500" y2="200" stroke="#1d1d22" strokeDasharray="2" />

              {/* Candles - dynamic rendering based on active coin direction */}
              {candles.map((candle, idx) => {
                const xPos = 40 + idx * 60;
                
                const openVal = candle.open;
                const closeVal = candle.close;
                const highVal = candle.high;
                const lowVal = candle.low;

                // Find min/max values of all visible candles to auto scale height precisely
                const allVals = candles.flatMap(c => [c.open, c.close, c.high, c.low]);
                const minVal = Math.min(...allVals);
                const maxVal = Math.max(...allVals);
                const range = maxVal - minVal || 1;

                // Scale formulas to fit in 220px height with 20px padding top/bottom
                const scale = (val) => 200 - ((val - minVal) / range) * 160;
                
                const yOpen = scale(openVal);
                const yClose = scale(closeVal);
                const yHigh = scale(highVal);
                const yLow = scale(lowVal);

                const isGreen = closeVal >= openVal;
                const candleColor = isGreen ? 'var(--color-success-green)' : 'var(--color-danger-red)';
                
                const rectY = Math.min(yOpen, yClose);
                const rectHeight = Math.max(Math.abs(yOpen - yClose), 4); // minimum 4px height

                return (
                  <g key={idx}>
                    {/* Wick */}
                    <line x1={xPos + 10} y1={yHigh} x2={xPos + 10} y2={yLow} stroke={candleColor} strokeWidth="1.5" />
                    {/* Body */}
                    <rect 
                      x={xPos} 
                      y={rectY} 
                      width="20" 
                      height={rectHeight} 
                      fill={isGreen ? 'transparent' : candleColor} 
                      stroke={candleColor} 
                      strokeWidth="1.5" 
                      rx="1"
                    />
                  </g>
                );
              })}
            </svg>
            
            <div className="chart-watermark font-heading">GOTHAM PRO ANALYTICS</div>
          </div>
        </div>

      </div>
    </div>
  );
}
