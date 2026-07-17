import React, { useState, useEffect, useRef } from 'react';
import './TerminalTopBar.css';
import { apiService } from '../services/apiService';

const COIN_LIST = [
  { symbol: 'BTC', name: 'Bitcoin' },
  { symbol: 'ETH', name: 'Ethereum' },
  { symbol: 'BNB', name: 'BNB' },
  { symbol: 'SOL', name: 'Solana' },
  { symbol: 'XRP', name: 'XRP' },
  { symbol: 'ADA', name: 'Cardano' },
  { symbol: 'DOGE', name: 'Dogecoin' },
  { symbol: 'SHIB', name: 'Shiba Inu' },
  { symbol: 'DOT', name: 'Polkadot' },
  { symbol: 'AVAX', name: 'Avalanche' }
];

export default function TerminalTopBar({ onExit, onNavigateTab, coinsList = [] }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const dropdownRef = useRef(null);
  const notificationRef = useRef(null);

  // List of searchable panels
  const panelOptions = [
    { type: 'panel', label: '🏠 Overview Dashboard', id: 'overview' },
    { type: 'panel', label: '📈 Candlestick Charts', id: 'market' },
    { type: 'panel', label: '📰 News Feed', id: 'news' },
    { type: 'panel', label: '🐋 Whale Tracker', id: 'whale' },
    { type: 'panel', label: '💼 Portfolio Holdings', id: 'portfolio' },
    { type: 'panel', label: '🔔 Price Alerts', id: 'alerts' },
    { type: 'panel', label: '🧮 Trading Calculator', id: 'tools' },
    { type: 'panel', label: '🔍 Screener', id: 'screener' }
  ];

  const activeCoins = coinsList.length > 0 ? coinsList : COIN_LIST;

  // Combine panels and coins for search suggestions
  const coinsOptions = activeCoins.map(c => ({
    type: 'coin',
    label: `📈 Chart: ${c.name} (${c.symbol}/USDT)`,
    id: 'market',
    symbol: c.symbol
  }));

  const allSuggestions = [...panelOptions, ...coinsOptions];

  const filteredSuggestions = searchQuery 
    ? allSuggestions.filter(item => item.label.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  // Click outside listener for dropdown and notifications
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Poll notifications when dropdown is open
  useEffect(() => {
    if (!showNotifications) return;

    let active = true;
    const fetchAlerts = async () => {
      setLoading(true);
      try {
        const res = await apiService.getOnchainData();
        if (active) {
          if (res && res.whaleAlerts) {
            setNotifications(res.whaleAlerts.slice(0, 5));
          } else {
            setNotifications([]);
          }
        }
      } catch (e) {
        console.warn('Failed to fetch notifications for top bar:', e);
        if (active) {
          setNotifications([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 15000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [showNotifications]);

  const handleSuggestionClick = (item) => {
    onNavigateTab(item.id);
    setSearchQuery('');
    setShowDropdown(false);
  };

  return (
    <header className="terminal-topbar">
      {/* Brand logo (Exit terminal on click) */}
      <div className="topbar-left" onClick={onExit} title="Exit Terminal (Back to Landing)">
        <svg className="bat-icon-small" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C8.5 2 7 5.5 7 5.5S5 5 3 6c0 0 1.5 3.5 3 4.5 0 0-2 2-3.5 1.5 0 0 .5 2 2.5 2.5 0 0-1 2-2 2.5 0 0 2.5 1 4-1 0 0 .5 2 2 3.5 0 0-.5-3.5-1.5-5 0 0 2.5-.5 3-2.5.5 2 3 2.5 3 2.5-1 1.5-1.5 5-1.5 5 1.5-1.5 2-3.5 2-3.5 1.5 2 4 1 4 1-1-.5-2-2.5-2-2.5 2-.5 2.5-2.5 2.5-2.5-1.5.5-3.5-1.5-3.5-1.5 1.5-1 3-4.5 3-4.5-2-1-4-.5-4-.5s-1.5-3.5-5-3.5z" />
        </svg>
        <span className="logo-text">GOTHAM<span className="logo-accent">.</span></span>
        <span className="terminal-badge font-mono">TERM_V1.0</span>
      </div>

      {/* Command Search Bar */}
      <div className="topbar-middle" ref={dropdownRef}>
        <div className="search-input-wrapper">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input 
            type="text" 
            placeholder="Type 'market', 'BTC', 'whale'... to jump"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => {
              if (searchQuery) setShowDropdown(true);
            }}
          />
        </div>

        {/* Suggestion Dropdown */}
        {showDropdown && filteredSuggestions.length > 0 && (
          <div className="search-dropdown font-mono">
            {filteredSuggestions.map((item, index) => (
              <div 
                key={index} 
                className="search-dropdown-item"
                onClick={() => handleSuggestionClick(item)}
              >
                <span>{item.label}</span>
                <span className="shortcut-label">GO ↵</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right Actions: Alert counter & profile info */}
      <div className="topbar-right" ref={notificationRef}>
        <div 
          className={`alert-bell-wrapper ${showNotifications ? 'active' : ''}`} 
          title="System Alerts" 
          onClick={() => setShowNotifications(!showNotifications)}
        >
          <svg className="topbar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <span className="alert-count font-mono">
            {notifications.length > 0 ? notifications.length : '3'}
          </span>
        </div>

        {/* Notifications Popover Dropdown */}
        {showNotifications && (
          <div className="notifications-dropdown font-mono">
            <div className="notifications-header">
              <span className="title">System Alert History</span>
              <span className="status-live">LIVE</span>
            </div>
            
            <div className="notifications-list">
              {loading ? (
                <div className="notifications-empty">
                  <div className="panel-loading-spinner mini"></div>
                  <span>Syncing alert history feed...</span>
                </div>
              ) : notifications.length > 0 ? (
                notifications.map((notif) => (
                  <a 
                    key={notif.id} 
                    href={notif.txUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="notification-item"
                  >
                    <div className="item-header">
                      <span className="badge-whale">WHALE TRANSFER</span>
                      <span className="item-time">{notif.timeAgo}</span>
                    </div>
                    <div className="item-body">
                      {notif.amount} <span className="highlight-currency">{notif.currencyCode}</span> worth <span className="highlight-val">{notif.usdValue}</span> transferred from <strong>{notif.fromLabel}</strong> to <strong>{notif.toLabel}</strong>
                    </div>
                  </a>
                ))
              ) : (
                <div className="notifications-empty">
                  <span>No recent notifications found.</span>
                </div>
              )}
            </div>
            
            <div 
              className="notifications-footer" 
              onClick={() => { 
                setShowNotifications(false); 
                onNavigateTab('alerts'); 
              }}
            >
              <span>Open Alert Manager ➔</span>
            </div>
          </div>
        )}

        <div className="user-profile-badge">
          <span className="online-indicator"></span>
          <span className="user-name font-mono">AGENT_BAT</span>
        </div>
      </div>
    </header>
  );
}
