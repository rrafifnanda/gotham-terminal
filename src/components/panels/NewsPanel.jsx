import React, { useState, useEffect } from 'react';
import './NewsPanel.css';
import { apiService } from '../../services/apiService';

export default function NewsPanel() {
  const [articles, setArticles] = useState(null);
  const [fearGreedIndex, setFearGreedIndex] = useState(null);
  const [selectedCoinFilter, setSelectedCoinFilter] = useState('ALL');
  const [selectedSentimentFilter, setSelectedSentimentFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const articlesPerPage = 5;

  useEffect(() => {
    let active = true;
    const fetchNews = async () => {
      const res = await apiService.getNewsPage();
      if (active) {
        setArticles(res.articles);
        setFearGreedIndex(res.fearGreedIndex);
      }
    };
    fetchNews();
    const interval = setInterval(fetchNews, 60000); // news updates every 60s
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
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

  // Pagination slicing
  const totalPages = Math.ceil(filteredArticles.length / articlesPerPage);
  const startIndex = (currentPage - 1) * articlesPerPage;
  const paginatedArticles = filteredArticles.slice(startIndex, startIndex + articlesPerPage);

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
        {paginatedArticles.length > 0 ? (
          paginatedArticles.map((article) => (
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

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="news-pagination font-mono">
            <button 
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} 
              disabled={currentPage === 1}
              className="pag-btn"
            >
              &lt; PREV
            </button>
            <span className="pag-info">PAGE {currentPage} OF {totalPages}</span>
            <button 
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} 
              disabled={currentPage === totalPages}
              className="pag-btn"
            >
              NEXT &gt;
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
