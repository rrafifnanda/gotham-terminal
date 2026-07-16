import React from 'react';
import './WhyGotham.css';

export default function WhyGotham() {
  return (
    <section className="why-gotham-section" id="why-gotham">
      <div className="container why-gotham-container">
        
        {/* Left Column: Text & Value Propositions */}
        <div className="why-text-col">
          <h2 className="section-title text-left">Why Gotham?</h2>
          <p className="section-desc text-left">Kami tidak membuat charts yang ramai atau dashboard penuh iklan. Kami menyederhanakan data kompleks menjadi sinyal trading yang bersih.</p>
          
          <div className="value-props">
            <div className="value-prop-item">
              <span className="bullet-point">✓</span>
              <div>
                <h4>Zero Tab Clutter</h4>
                <p>Kombinasi news aggregator, on-chain metrics, chart, dan alert dalam satu layar. Lupakan 10 tab bursa yang lemot.</p>
              </div>
            </div>

            <div className="value-prop-item">
              <span className="bullet-point">✓</span>
              <div>
                <h4>Fokus pada Kecepatan & Kejelasan</h4>
                <p>Desain minimalis berbasis high-performance untuk respon data mili-detik. Teks terbaca jelas dengan rasio kontras tinggi.</p>
              </div>
            </div>

            <div className="value-prop-item">
              <span className="bullet-point">✓</span>
              <div>
                <h4>Dibuat oleh Trader untuk Trader</h4>
                <p>Setiap fitur diuji langsung di pasar live. Kami hanya memunculkan metrik yang terbukti menggerakkan aksi jual-beli.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: High-fidelity Tech Graphic (SVG) */}
        <div className="why-visual-col">
          <div className="graphic-container">
            <svg viewBox="0 0 400 400" className="tech-svg">
              <defs>
                <radialGradient id="circleGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--accent-yellow)" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                </radialGradient>
              </defs>
              
              {/* Background Glow */}
              <circle cx="200" cy="200" r="180" fill="url(#circleGlow)" />
              
              {/* Radar Circle Lines */}
              <circle cx="200" cy="200" r="120" stroke="var(--border-steel)" strokeWidth="1.5" fill="none" strokeDasharray="4 4" />
              <circle cx="200" cy="200" r="80" stroke="var(--border-steel)" strokeWidth="1.5" fill="none" />
              <circle cx="200" cy="200" r="40" stroke="var(--accent-yellow)" strokeWidth="1" fill="none" opacity="0.5" />
              
              {/* Crossed lines */}
              <line x1="200" y1="50" x2="200" y2="350" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="1.5" />
              <line x1="50" y1="200" x2="350" y2="200" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="1.5" />
              
              {/* Scanning Ray */}
              <polygon points="200,200 300,100 260,70" fill="rgba(244, 196, 48, 0.05)" />
              
              {/* Signal nodes */}
              <circle cx="200" cy="200" r="4" fill="var(--accent-yellow)" />
              
              <circle cx="260" cy="140" r="6" fill="var(--accent-yellow)" className="node-pulse" />
              <circle cx="150" cy="270" r="4" fill="#00E676" />
              <circle cx="290" cy="230" r="5" fill="#E53935" />
              <circle cx="110" cy="130" r="4.5" fill="var(--accent-yellow)" />

              {/* Connecting lines to targets */}
              <line x1="200" y1="200" x2="260" y2="140" stroke="var(--accent-yellow)" strokeWidth="1.5" strokeDasharray="2 2" />
              <line x1="200" y1="200" x2="150" y2="270" stroke="#00E676" strokeWidth="1" opacity="0.7" />
              <line x1="200" y1="200" x2="290" y2="230" stroke="#E53935" strokeWidth="1" opacity="0.7" />
            </svg>
            
            {/* Float HUD card */}
            <div className="floating-hud-card">
              <span className="hud-label font-mono">STEALTH SCAN: ACTIVE</span>
              <span className="hud-value font-mono">99.8% ACC</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
