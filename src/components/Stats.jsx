import React from 'react';
import './Stats.css';

export default function Stats() {
  const stats = [
    { number: "100+", label: "Coins Tracked" },
    { number: "15+", label: "News Feeds" },
    { number: "24/7", label: "Scanner Uptime" },
    { number: "12ms", label: "Avg Latency" }
  ];

  return (
    <section className="stats-section" id="stats">
      <div className="container stats-container">
        {stats.map((stat, index) => (
          <div className="stat-card" key={index}>
            <div className="stat-number font-mono text-gradient-yellow">{stat.number}</div>
            <div className="stat-label font-heading">{stat.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
