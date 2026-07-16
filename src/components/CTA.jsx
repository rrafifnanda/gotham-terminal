import React from 'react';
import './CTA.css';

export default function CTA() {
  const handleLaunch = () => {
    alert("Launching Gotham Crypto Terminal... (Preview Mode Authorized)");
  };

  return (
    <section className="cta-section">
      <div className="glow-bg-bottom"></div>
      
      <div className="container cta-container">
        <h2 className="cta-headline">Your Signal Awaits.</h2>
        <p className="cta-sub">
          Dapatkan keunggulan kompetitif sekarang. Akses penuh ke scanner real-time, live chart, sentimen feed, dan tracker whale dalam hitungan detik.
        </p>
        
        <div className="cta-action">
          <button onClick={handleLaunch} className="btn-primary btn-cta-large" id="cta-bottom-btn">
            Launch Terminal
          </button>
        </div>
      </div>
    </section>
  );
}
