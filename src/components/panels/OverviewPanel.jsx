import React, { useState, useEffect } from 'react';
import './OverviewPanel.css';
import { apiService } from '../../services/apiService';

export default function OverviewPanel({ onNavigateTab }) {
  const [data, setData] = useState(null);
  const [globalStats, setGlobalStats] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchData = async () => {
      const overviewRes = await apiService.getOverviewData();
      const statsRes = await apiService.getMarketStats();
      if (active) {
        setData(overviewRes);
        setGlobalStats(statsRes.globalStats);
      }
    };
    fetchData();
    // Poll every 15 seconds as per Spec 7
    const interval = setInterval(fetchData, 15000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const handleMarketNavigate = () => onNavigateTab('market');
  const handleNewsNavigate = () => onNavigateTab('news');
  const handleWhaleNavigate = () => onNavigateTab('whale');

  if (!data || !globalStats) {
    return (
      <div className="panel-loading font-mono">
        <div className="panel-loading-spinner"></div>
        <span>INITIALIZING SECURE GOTHAM FEED...</span>
      </div>
    );
  }

  const { tickers, miniCharts, latestNews, fearGreedIndex, portfolioSummary, whaleAlerts } = data;

  // Render BTC and ETH sparkline paths dynamically based on data points
  const getSparklinePath = (points) => {
    if (!points || points.length === 0) return '';
    const min = Math.min(...points);
    const max = Math.max(...points);
    const range = max - min || 1;
    return points.map((p, i) => {
      const x = (i / (points.length - 1)) * 100;
      const y = 30 - ((p - min) / range) * 26; // leaves 4px padding
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ');
  };

  return (
    <div className="overview-panel">
      {/* 1. Horizontal Auto-scroll Price Ticker */}
      <div className="ticker-banner">
        <div className="ticker-track">
          {tickers.concat(tickers).map((coin, index) => (
            <div className="ticker-banner-item" key={index} onClick={handleMarketNavigate}>
              <span className="sym font-heading">{coin.symbol}</span>
              <span className="val font-mono">${coin.price.toLocaleString(undefined, {minimumFractionDigits: coin.price < 1 ? 3 : 2})}</span>
              <span className={`pct font-mono ${coin.change24h >= 0 ? 'up' : 'down'}`}>
                {coin.change24h >= 0 ? '▲' : '▼'}{Math.abs(coin.change24h).toFixed(2)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Stats bar */}
      <div className="overview-global-stats font-mono">
        <span>MARKET CAP: <span className="text-gradient-yellow">{globalStats.totalMarketCap}</span></span>
        <span className="divider-dot">•</span>
        <span>BTC DOMINANCE: <span className="text-gradient-yellow">{globalStats.btcDominance}</span></span>
        <span className="divider-dot">•</span>
        <span>24H VOLUME: <span className="text-gradient-yellow">{globalStats.volume24h}</span></span>
      </div>

      {/* Main Grid Area */}
      <div className="overview-grid">
        
        {/* Section A: Sparklines / Charts */}
        {miniCharts.map((chart, idx) => {
          const coinData = tickers.find(t => t.symbol === chart.symbol) || { price: 0, change24h: 0 };
          const isUp = coinData.change24h >= 0;
          return (
            <div className="overview-card chart-mini-card" key={idx} onClick={handleMarketNavigate} title="Jump to full chart">
              <div className="card-header-row">
                <span className="card-title font-heading">{chart.symbol}/USDT Sparkline</span>
                <span className={`${isUp ? 'price-up' : 'price-down'} font-mono`}>
                  ${coinData.price.toLocaleString(undefined, {minimumFractionDigits: coinData.price < 1 ? 3 : 2})} ({isUp ? '+' : ''}{coinData.change24h.toFixed(2)}%)
                </span>
              </div>
              <div className="spark-wrapper">
                <svg viewBox="0 0 100 30" className="sparkline-svg">
                  <path 
                    d={getSparklinePath(chart.points)} 
                    fill="none" 
                    stroke={isUp ? 'var(--color-success-green)' : 'var(--color-danger-red)'} 
                    strokeWidth="1.5" 
                  />
                </svg>
              </div>
            </div>
          );
        })}

        {/* Section B: Portfolio summary & Fear Greed index */}
        <div className="overview-card portfolio-summary-card" onClick={() => onNavigateTab('portfolio')} title="Go to Portfolio">
          <span className="card-title font-heading">Portfolio Summary</span>
          <div className="port-content">
            <div className="port-value font-mono">${portfolioSummary.totalValue.toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
            <div className="port-pnl font-mono success">Daily Change: +{portfolioSummary.pnl24h}% (+${((portfolioSummary.totalValue * portfolioSummary.pnl24h) / 100).toFixed(2)})</div>
          </div>
        </div>

        <div className="overview-card fear-greed-card" onClick={handleNewsNavigate} title="Go to News/Sentiment">
          <span className="card-title font-heading">Fear & Greed Index</span>
          <div className="fg-content">
            <div className="fg-circle font-mono">
              <span className="fg-val">{fearGreedIndex.value}</span>
              <span className="fg-lbl">{fearGreedIndex.label}</span>
            </div>
          </div>
        </div>

        {/* Section C: News & Whale Alerts */}
        <div className="overview-card news-mini-card" onClick={handleNewsNavigate} title="Go to News Feed">
          <span className="card-title font-heading">Stealth News Feed</span>
          <div className="news-mini-list">
            {latestNews.map((item) => (
              <div className="news-mini-item" key={item.id}>
                <span className="news-mini-meta font-mono">{item.time} | {item.source}</span>
                <p className="news-mini-title">{item.title}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="overview-card whale-mini-card" onClick={handleWhaleNavigate} title="Go to Whale Tracker">
          <span className="card-title font-heading">Recent Whale Movements</span>
          <div className="whale-mini-list">
            {whaleAlerts.map((whale) => (
              <div className="whale-mini-item font-mono" key={whale.id}>
                <span className="action">[{whale.direction === 'exchange_in' ? 'INFLOW' : 'OUTFLOW'}]</span>
                <span className="details">{whale.amount} to {whale.direction === 'exchange_in' ? 'Exchange' : 'Wallet'} ({whale.time})</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
