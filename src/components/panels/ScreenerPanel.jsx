import React, { useState, useEffect } from 'react';
import './ScreenerPanel.css';
import { apiService } from '../../services/apiService';

export default function ScreenerPanel() {
  const [coins, setCoins] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [sortField, setSortField] = useState('change24h');
  const [sortAsc, setSortAsc] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchScreener = async () => {
      const res = await apiService.getScreenerData();
      if (active) {
        setCoins(res.coins);
      }
    };
    fetchScreener();
    const interval = setInterval(fetchScreener, 30000); // refresh every 30s
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  if (!coins) {
    return (
      <div className="panel-loading font-mono">
        <div className="panel-loading-spinner"></div>
        <span>DOWNLOADING COINGECKO MARKETS DATABASE...</span>
      </div>
    );
  }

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
  const processedCoins = coins.filter(c => {
    const matchesSearch = c.symbol.toLowerCase().includes(search.toLowerCase()) || 
                          c.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || c.category === selectedCategory;
    return matchesSearch && matchesCategory;
  }).sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];

    // Clean numeric values for proper sorting
    if (typeof valA === 'string' && (valA.endsWith('T') || valA.endsWith('B') || valA.endsWith('M'))) {
      const parseValue = (val) => {
        const num = parseFloat(val);
        if (val.endsWith('T')) return num * 1e12;
        if (val.endsWith('B')) return num * 1e9;
        if (val.endsWith('M')) return num * 1e6;
        return num;
      };
      valA = parseValue(valA);
      valB = parseValue(valB);
    }

    if (valA < valB) return sortAsc ? -1 : 1;
    if (valA > valB) return sortAsc ? 1 : -1;
    return 0;
  });

  return (
    <div className="screener-panel">
      {/* Search & Filter Controls */}
      <div className="screener-controls">
        
        {/* Search */}
        <div className="search-box">
          <input 
            type="text" 
            placeholder="Search coin by name or ticker..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="screener-search-input font-heading"
          />
        </div>

        {/* Category filters */}
        <div className="category-filters font-heading">
          {categories.map(cat => (
            <button 
              key={cat} 
              onClick={() => setSelectedCategory(cat)}
              className={`cat-btn ${selectedCategory === cat ? 'active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>

      </div>

      {/* Coins Table */}
      <div className="screener-table-wrapper">
        <table className="screener-table">
          <thead>
            <tr className="font-heading">
              <th onClick={() => handleSort('name')} className="sortable-th">Asset {sortField === 'name' ? (sortAsc ? '▲' : '▼') : ''}</th>
              <th onClick={() => handleSort('marketCap')} className="sortable-th text-right">Market Cap {sortField === 'marketCap' ? (sortAsc ? '▲' : '▼') : ''}</th>
              <th onClick={() => handleSort('volume24h')} className="sortable-th text-right">24H Volume {sortField === 'volume24h' ? (sortAsc ? '▲' : '▼') : ''}</th>
              <th onClick={() => handleSort('change24h')} className="sortable-th text-right">24H Change {sortField === 'change24h' ? (sortAsc ? '▲' : '▼') : ''}</th>
              <th onClick={() => handleSort('category')} className="sortable-th">Category {sortField === 'category' ? (sortAsc ? '▲' : '▼') : ''}</th>
            </tr>
          </thead>
          <tbody className="font-mono">
            {processedCoins.map((coin, index) => (
              <tr key={index}>
                <td className="font-heading bold">
                  <span className="ticker-badge">{coin.symbol}</span>
                  <span className="coin-full-name">{coin.name}</span>
                </td>
                <td className="text-right">${coin.marketCap}</td>
                <td className="text-right">${coin.volume24h}</td>
                <td className={`text-right ${coin.change24h >= 0 ? 'up' : 'down'}`}>
                  {coin.change24h >= 0 ? '+' : ''}{coin.change24h.toFixed(2)}%
                </td>
                <td>
                  <span className="category-tag">{coin.category}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
