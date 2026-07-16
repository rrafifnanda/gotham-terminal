import React from 'react';
import './WhalePanel.css';
import { WHALES, GAS_TRACKER, FUNDING_RATES } from '../../constants/mockTerminalData';

export default function WhalePanel() {
  return (
    <div className="whale-panel">
      
      {/* Top row widgets: Gas Tracker & Stats */}
      <div className="whale-top-widgets">
        
        {/* Gas Tracker widget */}
        <div className="whale-card gas-widget">
          <h4 className="panel-title font-heading">Network Gas Tracker</h4>
          <div className="gas-rates font-mono">
            <div className="gas-item green">
              <span className="label">Low</span>
              <span className="value">{GAS_TRACKER.low} {GAS_TRACKER.unit}</span>
            </div>
            <div className="gas-item yellow">
              <span className="label">Standard</span>
              <span className="value">{GAS_TRACKER.medium} {GAS_TRACKER.unit}</span>
            </div>
            <div className="gas-item red">
              <span className="label">Fast</span>
              <span className="value">{GAS_TRACKER.high} {GAS_TRACKER.unit}</span>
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
              {FUNDING_RATES.map((f, i) => (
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

      {/* Main Whale alerts feed */}
      <div className="whale-alerts-feed">
        <div className="panel-header-row">
          <h3 className="panel-title font-heading">Live On-Chain Whale Scanners</h3>
          <span className="stealth-indicator font-mono">SCAN_LIVE_OK</span>
        </div>

        <div className="alerts-list">
          {WHALES.map((w) => (
            <div className="whale-alert-row font-mono" key={w.id}>
              <div className="alert-time">{w.time}</div>
              
              <div className="alert-direction">
                <span className={`direction-badge ${w.direction}`}>
                  {w.direction.replace('_', ' ').toUpperCase()}
                </span>
              </div>

              <div className="alert-content">
                Moved <span className="highlight-amount">{w.amount}</span> worth <span className="highlight-val">{w.usdValue}</span> via <span className="highlight-exchange">{w.exchange}</span>
              </div>

              <div className="alert-hash" title="Transaction Hash">
                <code>{w.hash}</code>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
