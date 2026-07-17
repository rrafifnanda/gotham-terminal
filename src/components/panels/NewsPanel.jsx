import React, { useState, useEffect } from 'react';
import './NewsPanel.css';
import { apiService } from '../../services/apiService';

export default function NewsPanel() {
  const [articles, setArticles] = useState(null);
  const [fearGreedIndex, setFearGreedIndex] = useState(null);
  const [selectedCoinFilter, setSelectedCoinFilter] = useState('ALL');
  const [selectedSentimentFilter, setSelectedSentimentFilter] = useState('ALL');
  const [visibleCount, setVisibleCount] = useState(6);

  useEffect(() => {
    let active = true;
    const fetchNews = async () => {
      const res = await apiService.getNewsPage();
      if (active && res) {
        if (res.fearGreedIndex) {
          setFearGreedIndex(res.fearGreedIndex);
        }
        if (res.articles) {
          setArticles((prev) => {
            if (!prev) return res.articles;
            // Prevent duplicates when merging live updates
            const existingIds = new Set(prev.map(a => a.id));
            const fresh = res.articles.filter(a => !existingIds.has(a.id));
            const merged = [...fresh, ...prev];
            // Prepend new live articles at the top sorted chronologically
            return merged.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());
          });
        }
      }
    };
    fetchNews();
    const interval = setInterval(fetchNews, 60000); // news updates every 60s
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  // Reset visible count when filters change
  useEffect(() => {
    setVisibleCount(6);
  }, [selectedCoinFilter, selectedSentimentFilter]);

  if (!articles || !fearGreedIndex) {
    return (
      <div className="panel-loading font-mono">
        <div className="panel-loading-spinner"></div>
        <span>COMPILING STEALTH NEWS & SENTIMENT...</span>
      </div>
    );
  }

  // Filter logic
  const filteredArticles = articles.filter((article) => {
    const matchesCoin = selectedCoinFilter === 'ALL' || 
                        article.relatedCoins.some(coin => coin.toLowerCase() === selectedCoinFilter.toLowerCase());
    const matchesSentiment = selectedSentimentFilter === 'ALL' || article.sentiment === selectedSentimentFilter.toLowerCase();
    return matchesCoin && matchesSentiment;
  });

  // Infinite slice
  const visibleArticles = filteredArticles.slice(0, visibleCount);

  return (
    <div className="news-panel">
      {/* Top Banner: Fear Greed Gauge & Filters */}
      <div className="news-top-banner">
        
        {/* Left Side: Fear & Greed display */}
        <div className="news-fg-card">
          <h4 className="panel-title font-heading">Market Sentiment</h4>
          <div className="news-fg-row font-mono">
            <div className="news-fg-num">{fearGreedIndex.value}</div>
            <div className="news-fg-lbl">
              <span>Fear & Greed Index</span>
              <span className="greed-color">{fearGreedIndex.label}</span>
            </div>
          </div>
        </div>

        {/* Right Side: Filters */}
        <div className="news-filters font-heading">
          <div className="filter-group">
            <span className="filter-label">Coin:</span>
            <div className="filter-options">
              {['ALL', 'BTC', 'ETH', 'SOL'].map((coin) => (
                <button 
                  key={coin} 
                  onClick={() => setSelectedCoinFilter(coin)}
                  className={`filter-btn ${selectedCoinFilter === coin ? 'active' : ''}`}
                >
                  {coin}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <span className="filter-label">Sentiment:</span>
            <div className="filter-options">
              {['ALL', 'BULLISH', 'NEUTRAL', 'BEARISH'].map((sent) => (
                <button 
                  key={sent} 
                  onClick={() => setSelectedSentimentFilter(sent)}
                  className={`filter-btn ${selectedSentimentFilter === sent ? 'active' : ''}`}
                >
                  {sent}
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Main Articles List */}
      <div className="news-feed-list">
        {visibleArticles.length > 0 ? (
          visibleArticles.map((article) => (
            <article className="news-card-full" key={article.id}>
              <div className="news-card-header">
                <div className="meta-left font-mono">
                  <span className="source-label">{article.source}</span>
                  <span className="time-dot">•</span>
                  <span className="time-label">{article.time}</span>
                </div>
                
                <div className="meta-right font-mono">
                  {article.relatedCoins.map(coin => (
                    <span className="coin-tag" key={coin}>{coin}</span>
                  ))}
                  <span className={`sentiment-badge ${article.sentiment}`}>
                    {article.sentiment}
                  </span>
                </div>
              </div>

              <h3 className="article-title">{article.title}</h3>
              <p className="article-desc">{article.desc}</p>
            </article>
          ))
        ) : (
          <div className="news-empty-state font-mono">
            No articles match the selected filters. Clear tags to see more signals.
          </div>
        )}

        {/* Load More Button (Infinite feed triggers) */}
        {visibleCount < filteredArticles.length && (
          <div className="news-pagination font-mono">
            <button 
              onClick={() => setVisibleCount(prev => prev + 6)} 
              className="pag-btn"
              style={{ width: '100%', maxWidth: '240px' }}
            >
              LOAD MORE SIGNALS ➔
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
