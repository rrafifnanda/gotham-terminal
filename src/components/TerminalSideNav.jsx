import React, { useState } from 'react';
import './TerminalSideNav.css';

export default function TerminalSideNav({ activeTab, setActiveTab }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    { 
      id: 'overview', 
      label: 'Overview', 
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="nav-svg">
          <rect x="3" y="3" width="7" height="9" rx="1"/>
          <rect x="14" y="3" width="7" height="5" rx="1"/>
          <rect x="14" y="12" width="7" height="9" rx="1"/>
          <rect x="3" y="16" width="7" height="5" rx="1"/>
        </svg>
      ) 
    },
    { 
      id: 'market', 
      label: 'Market', 
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="nav-svg">
          <path d="M3 3v18h18"/>
          <path d="m18.7 8-5.1 5.2-2.8-2.7L7 14.3"/>
        </svg>
      ) 
    },
    { 
      id: 'news', 
      label: 'News Feed', 
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="nav-svg">
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
          <path d="M16 8h2"/>
          <path d="M16 12h2"/>
          <path d="M16 16h2"/>
          <path d="M6 8h6v8H6z"/>
        </svg>
      ) 
    },
    { 
      id: 'whale', 
      label: 'Whale Alerts', 
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="nav-svg">
          <circle cx="12" cy="5" r="3"/>
          <circle cx="5" cy="19" r="3"/>
          <circle cx="19" cy="19" r="3"/>
          <path d="M12 8v8"/>
          <path d="m8.5 16.5 3.5-3.5 3.5 3.5"/>
        </svg>
      ) 
    },
    { 
      id: 'portfolio', 
      label: 'Portfolio', 
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="nav-svg">
          <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
          <path d="M12 2v10h10"/>
        </svg>
      ) 
    },
    { 
      id: 'alerts', 
      label: 'Alerts Manager', 
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="nav-svg">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
        </svg>
      ) 
    },
    { 
      id: 'tools', 
      label: 'Trading Tools', 
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="nav-svg">
          <path d="M4 21v-7"/>
          <path d="M4 10V3"/>
          <path d="M12 21v-9"/>
          <path d="M12 8V3"/>
          <path d="M20 21v-5"/>
          <path d="M20 12V3"/>
          <path d="M1 14h6"/>
          <path d="M9 8h6"/>
          <path d="M17 16h6"/>
        </svg>
      ) 
    },
    { 
      id: 'screener', 
      label: 'Screener', 
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="nav-svg">
          <circle cx="11" cy="11" r="8"/>
          <path d="m21 21-4.3-4.3"/>
          <path d="M8 11h6"/>
        </svg>
      ) 
    }
  ];

  return (
    <aside className={`terminal-sidenav ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="sidenav-menu">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`sidenav-btn ${activeTab === item.id ? 'active' : ''}`}
            title={item.label}
          >
            <span className="btn-icon">{item.icon}</span>
            {!isCollapsed && <span className="btn-label">{item.label}</span>}
          </button>
        ))}
      </div>

      {/* Collapse button at bottom */}
      <div className="sidenav-footer">
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)} 
          className="collapse-toggle-btn"
          title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {isCollapsed ? '→' : '← Collapse'}
        </button>
      </div>
    </aside>
  );
}
