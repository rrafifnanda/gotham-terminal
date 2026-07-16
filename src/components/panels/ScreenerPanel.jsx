import React, { useState } from 'react';
import './ScreenerPanel.css';
import { SCREENER_COINS } from '../../constants/mockTerminalData';

export default function ScreenerPanel() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [sortField, setSortField] = useState('change24h');
  const [sortAsc, setSortAsc] = useState(false);

  // Categories list
  const categories = ['ALL', 'Layer 1', 'DeFi', 'Stablecoin'];

  const handleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false); // default desc
    }
  };

  // Filter & Sort
  const processedCoins = SCREENER_COINS.filter(c => {
    const matchesSearch = c.symbol.toLowerCase().includes(search.toLowerCase()) || 
                          c.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || c.category === selectedCategory;
    return matchesSearch && matchesCategory;
  }).sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];

    // Remove suffix for numeric comparison if needed (e.g. "1.34T" or "28.4B")
    const cleanNum = (val) => {
      if (typeof val === 'number') return val;
      if (val.endsWith('T')) return parseFloat(val) * 1e12;
      if (val.endsWith('B')) return parseFloat(val) * 1e9;
      if (val.endsWith('M')) return parseFloat(val) * 1e6;
      return parseFloat(val);
    };

    if (sortField === 'marketCap' || sortField === 'volume24h') {
      valA = cleanNum(valA);
      valB = cleanNum(valB);
    }

    if (valA < valB) return sortAsc ? -1 : 1;
    if (valA > valB) return sortAsc ? 1 : -1;
    return 0;
  });

  return (
    <div className="screener-panel">
      {/* Control row */}
      <div className="screener-controls">
        
        {/* Search Input */}
        <div className="screener-search font-heading">
          <input 
            type="text"
            placeholder="Search symbol or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="screener-search-input"
          />
        </div>

        {/* Category filters */}
        <div className="screener-filters font-heading">
          {categories.map(cat => (
            <button 
              key={cat} 
              onClick={() => setSelectedCategory(cat)}
              className={`filter-btn ${selectedCategory === cat ? 'active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>

      </div>

      {/* Grid Screener Table */}
      <div className="screener-table-card">
        <div className="screener-table-wrapper">
          <table className="screener-table">
            <thead>
              <tr className="font-heading">
                <th onClick={() => handleSort('symbol')} className="sortable">Asset {sortField === 'symbol' ? (sortAsc ? '▲' : '▼') : ''}</th>
                <th onClick={() => handleSort('category')} className="sortable">Category {sortField === 'category' ? (sortAsc ? '▲' : '▼') : ''}</th>
                <th onClick={() => handleSort('marketCap')} className="sortable text-right">Market Cap {sortField === 'marketCap' ? (sortAsc ? '▲' : '▼') : ''}</th>
                <th onClick={() => handleSort('volume24h')} className="sortable text-right">24h Volume {sortField === 'volume24h' ? (sortAsc ? '▲' : '▼') : ''}</th>
                <th onClick={() => handleSort('change24h')} className="sortable text-right">24h Chg {sortField === 'change24h' ? (sortAsc ? '▲' : '▼') : ''}</th>
              </tr>
            </thead>
            <tbody>
              {processedCoins.length > 0 ? (
                processedCoins.map((coin, index) => (
                  <tr key={index} className="screener-row">
                    <td>
                      <div className="coin-info">
                        <span className="coin-symbol font-heading">{coin.symbol}</span>
                        <span className="coin-name">{coin.name}</span>
                      </div>
                    </td>
                    <td><span className="category-badge font-mono">{coin.category}</span></td>
                    <td className="font-mono text-right">${coin.marketCap}</td>
                    <td className="font-mono text-right">${coin.volume24h}</td>
                    <td className={`font-mono text-right ${coin.change24h > 0 ? 'up' : coin.change24h < 0 ? 'down' : ''}`}>
                      {coin.change24h > 0 ? '+' : ''}{coin.change24h.toFixed(2)}%
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="screener-empty font-mono">
                    No coins found matching criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
