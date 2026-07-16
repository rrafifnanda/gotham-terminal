import React from 'react';
import './Hero.css';

export default function Hero({ onLaunch }) {
  return (
    <header className="hero-section" id="hero">
      <div className="glow-bg"></div>
      <div className="hud-grid-overlay"></div>

      <div className="container hero-container">
        <div className="hero-badge">
          <span className="badge-pulse"></span>
          REAL-TIME MARKET INTELLIGENCE
        </div>
        
        <h1 className="hero-headline">
          Trading Intelligence.<br />
          <span className="text-gradient-yellow">Gotham Style.</span>
        </h1>
        
        <p className="hero-subheadline">
          One unified terminal for news, metrics, and tools. Stop shifting tabs. Track smart money, aggregate news feeds, and analyze on-chain data in our stealth, high-fidelity environment.
        </p>

        <div className="hero-actions">
          <button onClick={onLaunch} className="btn-primary hero-btn-main" id="hero-cta-launch">
            Launch Terminal
          </button>
          <a href="#features" className="btn-secondary hero-btn-sub" id="hero-cta-features">
            Explore Features
          </a>
        </div>
      </div>
    </header>
  );
}
