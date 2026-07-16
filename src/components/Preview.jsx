import React from 'react';
import { TICKER_DATA, NEWS_DATA, WHALE_DATA, FEAR_GREED_VALUE } from '../constants/mockData';
import './Preview.css';

export default function Preview() {
  const handleUnlockClick = () => {
    alert("Launching Gotham Crypto Terminal... (Preview Mode Authorized)");
  };

  return (
    <section className="preview-section" id="preview">
      <div className="container">
        <div className="section-header">
          <div className="preview-mode-badge">PREVIEW MODE</div>
          <h2 className="section-title">A Glimpse Inside the Terminal</h2>
          <p className="section-desc">Get a restricted view of our trading environment. Real-time tickers, sentiment monitors, news feeds, and whale alerts are live inside the full terminal.</p>
        </div>

        {/* Dashboard Mockup Container - clicking anywhere launches terminal */}
        <div className="terminal-mockup" onClick={handleUnlockClick} title="Click to unlock full terminal">
          
          {/* Mockup Header/Tab Bar */}
          <div className="terminal-header">
            <div className="window-controls">
              <span className="dot dot-red"></span>
              <span className="dot dot-yellow"></span>
              <span className="dot dot-green"></span>
            </div>
            <div className="terminal-title">gotham@crypto-terminal:~/stealth-view</div>
            <div className="terminal-status-light"></div>
          </div>

          <div className="terminal-grid">
            
            {/* Widget 1: Price Ticker */}
            <div className="widget ticker-widget">
              <h3 className="widget-title">Live Ticker</h3>
              <div className="ticker-list">
                {TICKER_DATA.map((coin, index) => (
                  <div className="ticker-item" key={index}>
                    <span className="coin-symbol">{coin.symbol}</span>
                    <span className="coin-price font-mono">${coin.price.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                    <span className={`coin-change font-mono ${coin.isUp ? 'up' : 'down'}`}>
                      {coin.isUp ? '▲' : '▼'} {coin.change.toFixed(2)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Widget 2: Chart Mockup (SVG Static Line) */}
            <div className="widget chart-widget">
              <div className="widget-header-row">
                <h3 className="widget-title">BTC/USDT 24h Chart</h3>
                <span className="chart-price-indicator font-mono up">$64,230.50 (+1.45%)</span>
              </div>
              <div className="chart-canvas-mock">
                {/* SVG Line Chart */}
                <svg viewBox="0 0 400 150" className="svg-chart">
                  <defs>
                    <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent-yellow)" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="var(--accent-yellow)" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {/* Grid Lines */}
                  <line x1="0" y1="30" x2="400" y2="30" stroke="#222" strokeDasharray="3" />
                  <line x1="0" y1="75" x2="400" y2="75" stroke="#222" strokeDasharray="3" />
                  <line x1="0" y1="120" x2="400" y2="120" stroke="#222" strokeDasharray="3" />
                  
                  {/* Fill Under Chart */}
                  <path d="M 0 130 Q 50 110, 100 120 T 200 60 T 300 80 T 400 40 L 400 150 L 0 150 Z" fill="url(#chartGlow)" />
                  
                  {/* Chart Path */}
                  <path d="M 0 130 Q 50 110, 100 120 T 200 60 T 300 80 T 400 40" fill="none" stroke="var(--accent-yellow)" strokeWidth="2.5" />
                  
                  {/* Current Price Dot */}
                  <circle cx="400" cy="40" r="4.5" fill="var(--accent-yellow)" />
                </svg>
              </div>
            </div>

            {/* Widget 3: Fear & Greed Index */}
            <div className="widget fear-greed-widget">
              <h3 className="widget-title">Fear & Greed Index</h3>
              <div className="fear-greed-content">
                <div className="gauge-outer">
                  <div className="gauge-inner" style={{ transform: `rotate(${(FEAR_GREED_VALUE / 100) * 180 - 90}deg)` }}></div>
                  <div className="gauge-mask"></div>
                  <span className="gauge-value font-mono">{FEAR_GREED_VALUE}</span>
                </div>
                <div className="gauge-label font-heading">GREED</div>
              </div>
            </div>

            {/* Widget 4: News Feed */}
            <div className="widget news-widget">
              <h3 className="widget-title">Stealth Signals Feed</h3>
              <div className="news-list">
                {NEWS_DATA.slice(0, 2).map((news) => (
                  <div className="news-item" key={news.id}>
                    <div className="news-meta">
                      <span className="news-source">{news.source}</span>
                      <span className="news-time font-mono">{news.time}</span>
                    </div>
                    <p className="news-headline">{news.title}</p>
                    <span className="news-sentiment bullish">{news.sentiment}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Widget 5: Whale Alert (partially visible, bottom right) */}
            <div className="widget whale-widget">
              <h3 className="widget-title">Whale Order Alerts</h3>
              <div className="whale-list">
                {WHALE_DATA.slice(0, 2).map((whale) => (
                  <div className="whale-item" key={whale.id}>
                    <span className="font-mono text-gradient-yellow">[{whale.action}]</span>
                    <span className="whale-desc"> Transfer of {whale.amount} {whale.asset} ({whale.value})</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Locked / Blurred Overlay covering middle bottom section */}
          <div className="terminal-overlay">
            <div className="overlay-content">
              <svg className="lock-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <h4>Stealth Mode Engaged</h4>
              <p>On-Chain Scanners, Order Flows, and Full Alerts are restricted.</p>
              <button className="btn-primary" onClick={handleUnlockClick}>
                Unlock Full Terminal →
              </button>
            </div>
          </div>

        </div>

        <div className="preview-action-footer">
          <button onClick={handleUnlockClick} className="btn-unlock-link" id="preview-unlock-bottom">
            Launch Terminal to Unlock All Features →
          </button>
        </div>
      </div>
    </section>
  );
}
