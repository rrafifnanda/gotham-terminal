import React, { useState } from 'react';
import './TerminalSideNav.css';

export default function TerminalSideNav({ activeTab, setActiveTab }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: '🏠' },
    { id: 'market', label: 'Market', icon: '📈' },
    { id: 'news', label: 'News Feed', icon: '📰' },
    { id: 'whale', label: 'Whale Alerts', icon: '🐋' },
    { id: 'portfolio', label: 'Portfolio', icon: '💼' },
    { id: 'alerts', label: 'Alerts Manager', icon: '🔔' },
    { id: 'tools', label: 'Trading Tools', icon: '🧮' },
    { id: 'screener', label: 'Screener', icon: '🔍' }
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
