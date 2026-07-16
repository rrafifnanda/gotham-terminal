import React, { useState, useEffect } from 'react';
import './Navbar.css';

// ponytail: use standard browser scroll listener rather than a bulky library.
export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLaunch = () => {
    alert("Launching Gotham Crypto Terminal... (Preview Mode Authorized)");
  };

  return (
    <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`} id="main-navbar">
      <div className="navbar-container">
        <a href="#" className="navbar-logo">
          {/* Minimalist Bat Symbol SVG + Title */}
          <svg className="bat-icon" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C8.5 2 7 5.5 7 5.5S5 5 3 6c0 0 1.5 3.5 3 4.5 0 0-2 2-3.5 1.5 0 0 .5 2 2.5 2.5 0 0-1 2-2 2.5 0 0 2.5 1 4-1 0 0 .5 2 2 3.5 0 0-.5-3.5-1.5-5 0 0 2.5-.5 3-2.5.5 2 3 2.5 3 2.5-1 1.5-1.5 5-1.5 5 1.5-1.5 2-3.5 2-3.5 1.5 2 4 1 4 1-1-.5-2-2.5-2-2.5 2-.5 2.5-2.5 2.5-2.5-1.5.5-3.5-1.5-3.5-1.5 1.5-1 3-4.5 3-4.5-2-1-4-.5-4-.5s-1.5-3.5-5-3.5z" />
          </svg>
          <span className="logo-text">GOTHAM<span className="logo-accent">.</span></span>
        </a>

        <ul className="navbar-links">
          <li><a href="#features">Features</a></li>
          <li><a href="#preview">Preview</a></li>
          <li><a href="#why-gotham">Why Gotham</a></li>
          <li><a href="#stats">Stats</a></li>
        </ul>

        <div className="navbar-cta">
          <button onClick={handleLaunch} className="btn-primary-sm" id="nav-launch-btn">
            Launch Terminal
          </button>
        </div>
      </div>
    </nav>
  );
}
