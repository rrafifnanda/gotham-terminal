import React, { useState, useEffect } from 'react';
import './WhalePanel.css';
import { apiService } from '../../services/apiService';

export default function WhalePanel() {
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchOnchain = async () => {
      const res = await apiService.getOnchainData();
      if (active) {
        setData(res);
      }
    };
    fetchOnchain();
    const interval = setInterval(fetchOnchain, 15000); // refresh every 15s
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  if (!data) {
    return (
      <div className="panel-loading font-mono">
        <div className="panel-loading-spinner"></div>
        <span>ESTABLISHING HYPERLIQUID & ETHERSCAN LINKS...</span>
      </div>
    );
  }

  const { whaleAlerts, gasTracker, fundingRates } = data;

  return (
    <div className="whale-workspace">
      
      {/* Left Column: Whale Alerts (60% width) */}
      <div className="whale-alerts-col">
        <div className="whale-alerts-feed">
          <div className="panel-header-row">
            <h3 className="panel-title font-heading">Live On-Chain Whale Scanners</h3>
            <span className="stealth-indicator font-mono">SCAN_LIVE_OK</span>
          </div>

          <div className="alerts-list">
            {whaleAlerts.map((w) => (
              <div className="whale-alert-row font-mono" key={w.id}>
                {/* Left side: Alert Text matching cryptocurrencyalerting style */}
                <div className="alert-content-wrapper">
                  <span className="highlight-amount">{w.amount}</span>
                  
                  <span className="currency-pill">
                    <img 
                      src={`https://cryptocurrencyalerting.com/assets/img/logos/${w.currencyCode === 'BTCB' ? 'BTC' : w.currencyCode}.png`} 
                      alt={w.currencyCode} 
                      className="token-logo"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                    <span className="currency-code">{w.currencyCode}</span>
                  </span>

                  <span className="text-light"> worth </span>
                  <span className="highlight-val">{w.usdValue}</span>
                  <span className="text-light"> was transferred from </span>
                  <span className="highlight-address">{w.fromLabel}</span>
                  <span className="text-light"> to </span>
                  <span className="highlight-address">{w.toLabel}</span>
                  <span className="text-light">.</span>
                </div>

                {/* Right side: Time Ago, Network badge, Info icon link */}
                <div className="alert-metadata">
                  <span className="time-ago">{w.timeAgo}</span>
                  <span className="text-light"> via </span>
                  
                  <span className="network-pill">
                    <img 
                      src={`https://cryptocurrencyalerting.com/assets/img/logos/${w.blockchain === 'BSC' ? 'BNB' : 'ETH'}.png`} 
                      alt={w.blockchain} 
                      className="network-logo"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                    <span className="network-name">{w.blockchain}</span>
                  </span>

                  <a href={w.txUrl} target="_blank" rel="noopener noreferrer" className="info-link" title="Inspect Transaction">
                    <span className="info-icon">ⓘ</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Gas Tracker & Funding Rates stacked (40% width) */}
      <div className="whale-sidebar-col">
        
        {/* Gas Tracker widget */}
        <div className="whale-card gas-widget">
          <h4 className="panel-title font-heading">Network Gas Tracker</h4>
          <div className="gas-rates font-mono">
            <div className="gas-item green">
              <span className="label">Low</span>
              <span className="value">{gasTracker.low} {gasTracker.unit}</span>
            </div>
            <div className="gas-item yellow">
              <span className="label">Standard</span>
              <span className="value">{gasTracker.medium} {gasTracker.unit}</span>
            </div>
            <div className="gas-item red">
              <span className="label">Fast</span>
              <span className="value">{gasTracker.high} {gasTracker.unit}</span>
            </div>
          </div>
        </div>

        {/* Futures Funding Rates widget */}
        <div className="whale-card funding-widget">
          <h4 className="panel-title font-heading">Perpetual Funding Rates</h4>
          <table className="funding-table font-mono">
            <thead>
              <tr>
                <th>Coin</th>
                <th>Rate</th>
                <th>Open Interest</th>
              </tr>
            </thead>
            <tbody>
              {fundingRates.map((f, i) => (
                <tr key={i}>
                  <td>{f.symbol}</td>
                  <td className={f.rate >= 0.01 ? 'yellow' : ''}>{(f.rate * 100).toFixed(4)}%</td>
                  <td>{f.openInterest}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
