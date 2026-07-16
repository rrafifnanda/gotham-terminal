import React from 'react';
import './OverviewPanel.css';
import { TICKERS, NEWS, WHALES, FEAR_GREED, GLOBAL_STATS } from '../../constants/mockTerminalData';

export default function OverviewPanel({ onNavigateTab }) {
  const handleMarketNavigate = () => onNavigateTab('market');
  const handleNewsNavigate = () => onNavigateTab('news');
  const handleWhaleNavigate = () => onNavigateTab('whale');

  // Simple portfolio aggregate values
  const totalHoldingsValue = 28725.10;
  const dailyPnLPercent = 2.45;

  return (
    <div className="overview-panel">
      {/* 1. Horizontal Auto-scroll Price Ticker */}
      <div className="ticker-banner">
        <div className="ticker-track">
          {TICKERS.concat(TICKERS).map((coin, index) => (
            <div className="ticker-banner-item" key={index} onClick={handleMarketNavigate}>
              <span className="sym font-heading">{coin.symbol}</span>
              <span className="val font-mono">${coin.price.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
              <span className={`pct font-mono ${coin.change24h >= 0 ? 'up' : 'down'}`}>
                {coin.change24h >= 0 ? '▲' : '▼'}{Math.abs(coin.change24h).toFixed(2)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Stats bar */}
      <div className="overview-global-stats font-mono">
        <span>MARKET CAP: <span className="text-gradient-yellow">{GLOBAL_STATS.totalMarketCap}</span></span>
        <span className="divider-dot">•</span>
        <span>BTC DOMINANCE: <span className="text-gradient-yellow">{GLOBAL_STATS.btcDominance}</span></span>
        <span className="divider-dot">•</span>
        <span>24H VOLUME: <span className="text-gradient-yellow">{GLOBAL_STATS.volume24h}</span></span>
      </div>

      {/* Main Grid Area */}
      <div className="overview-grid">
        
        {/* Section A: Sparklines / Charts */}
        <div className="overview-card chart-mini-card" onClick={handleMarketNavigate} title="Jump to full chart">
          <div className="card-header-row">
            <span className="card-title font-heading">BTC/USDT Sparkline</span>
            <span className="price-up font-mono">$68,250.12 (+2.3%)</span>
          </div>
          <div className="spark-wrapper">
            <svg viewBox="0 0 100 30" className="sparkline-svg">
              <path d="M 0 25 L 15 28 L 30 20 L 45 22 L 60 12 L 75 8 L 90 10 L 100 2" fill="none" stroke="var(--color-success-green)" strokeWidth="1.5" />
            </svg>
          </div>
        </div>

        <div className="overview-card chart-mini-card" onClick={handleMarketNavigate} title="Jump to full chart">
          <div className="card-header-row">
            <span className="card-title font-heading">ETH/USDT Sparkline</span>
            <span className="price-down font-mono">$3,540.80 (-1.1%)</span>
          </div>
          <div className="spark-wrapper">
            <svg viewBox="0 0 100 30" className="sparkline-svg">
              <path d="M 0 5 L 15 8 L 30 15 L 45 12 L 60 22 L 75 25 L 90 20 L 100 22" fill="none" stroke="var(--color-danger-red)" strokeWidth="1.5" />
            </svg>
          </div>
        </div>

        {/* Section B: Portfolio summary & Fear Greed index */}
        <div className="overview-card portfolio-summary-card" onClick={() => onNavigateTab('portfolio')} title="Go to Portfolio">
          <span className="card-title font-heading">Portfolio Summary</span>
          <div className="port-content">
            <div className="port-value font-mono">${totalHoldingsValue.toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
            <div className="port-pnl font-mono success">Daily Change: +{dailyPnLPercent}% (+${((totalHoldingsValue * dailyPnLPercent) / 100).toFixed(2)})</div>
          </div>
        </div>

        <div className="overview-card fear-greed-card" onClick={handleNewsNavigate} title="Go to News/Sentiment">
          <span className="card-title font-heading">Fear & Greed Index</span>
          <div className="fg-content">
            <div className="fg-circle font-mono">
              <span className="fg-val">{FEAR_GREED.value}</span>
              <span className="fg-lbl">{FEAR_GREED.label}</span>
            </div>
          </div>
        </div>

        {/* Section C: News & Whale Alerts */}
        <div className="overview-card news-mini-card" onClick={handleNewsNavigate} title="Go to News Feed">
          <span className="card-title font-heading">Stealth News Feed</span>
          <div className="news-mini-list">
            {NEWS.slice(0, 3).map((item) => (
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
            {WHALES.slice(0, 3).map((whale) => (
              <div className="whale-mini-item font-mono" key={whale.id}>
                <span className="action">[{whale.direction === 'exchange_in' ? 'INFLOW' : 'OUTFLOW'}]</span>
                <span className="details">{whale.amount} ({whale.usdValue}) to {whale.exchange}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
