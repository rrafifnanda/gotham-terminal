import React, { useState } from 'react';
import './AlertsPanel.css';

export default function AlertsPanel() {
  const [alerts, setAlerts] = useState([
    { id: 1, symbol: "BTC", condition: "above", targetPrice: 70000, status: "active" },
    { id: 2, symbol: "ETH", condition: "below", targetPrice: 3400, status: "active" }
  ]);

  const history = [
    { symbol: "SOL", condition: "above", targetPrice: 145, triggeredAt: "2h ago" },
    { symbol: "LINK", condition: "below", targetPrice: 15.00, triggeredAt: "5h ago" }
  ];

  const [coinInput, setCoinInput] = useState('BTC');
  const [conditionInput, setConditionInput] = useState('above');
  const [priceInput, setPriceInput] = useState('');

  const handleAddAlert = (e) => {
    e.preventDefault();
    if (!priceInput || isNaN(priceInput)) {
      alert("Please enter a valid target price.");
      return;
    }

    setAlerts([...alerts, {
      id: Date.now(),
      symbol: coinInput,
      condition: conditionInput,
      targetPrice: parseFloat(priceInput),
      status: "active"
    }]);

    setPriceInput('');
  };

  const handleDeleteAlert = (id) => {
    setAlerts(alerts.filter(a => a.id !== id));
  };

  return (
    <div className="alerts-panel">
      <div className="alerts-workspace">
        
        {/* Left Side: Active Alerts & History */}
        <div className="alerts-list-column">
          
          {/* Active Alerts */}
          <div className="alerts-card">
            <h3 className="panel-title font-heading">Active Alerts</h3>
            <div className="alerts-table-wrapper">
              {alerts.length > 0 ? (
                <table className="alerts-table font-mono">
                  <thead>
                    <tr>
                      <th>Coin</th>
                      <th>Condition</th>
                      <th>Target Price</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {alerts.map((a) => (
                      <tr key={a.id}>
                        <td>{a.symbol}</td>
                        <td className="condition-cell">{a.condition.toUpperCase()}</td>
                        <td>${a.targetPrice.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                        <td><span className="status-indicator active">ACTIVE</span></td>
                        <td>
                          <button onClick={() => handleDeleteAlert(a.id)} className="btn-delete" title="Delete Alert">✕</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="alerts-empty font-mono">No active alerts. Add one on the right.</div>
              )}
            </div>
          </div>

          {/* Trigger History */}
          <div className="alerts-card">
            <h3 className="panel-title font-heading">Trigger History</h3>
            <div className="alerts-history-list font-mono">
              {history.map((h, i) => (
                <div className="history-row" key={i}>
                  <span className="hist-time">{h.triggeredAt}</span>
                  <span className="hist-content">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="alert-svg-icon" style={{width: '12px', height: '12px', marginRight: '6px', verticalAlign: 'middle', color: 'var(--accent-yellow)'}}><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                    <span className="highlight">{h.symbol}</span> triggered {h.condition} <span className="highlight">${h.targetPrice}</span>
                  </span>
                  <span className="status-indicator triggered">TRIGGERED</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Side: Add Alert Form */}
        <div className="add-alert-column">
          <div className="alerts-card">
            <h3 className="panel-title font-heading">Create Alert</h3>
            
            <form onSubmit={handleAddAlert} className="add-alert-form font-heading">
              <div className="form-group">
                <label>Coin Symbol:</label>
                <select value={coinInput} onChange={(e) => setCoinInput(e.target.value)} className="form-select">
                  <option value="BTC">BTC (Bitcoin)</option>
                  <option value="ETH">ETH (Ethereum)</option>
                  <option value="SOL">SOL (Solana)</option>
                  <option value="LINK">LINK (Chainlink)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Trigger Condition:</label>
                <select value={conditionInput} onChange={(e) => setConditionInput(e.target.value)} className="form-select">
                  <option value="above">Price Go Above</option>
                  <option value="below">Price Go Below</option>
                </select>
              </div>

              <div className="form-group">
                <label>Target Price (USD):</label>
                <input 
                  type="text" 
                  placeholder="e.g. 70000"
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  className="form-input" 
                  required
                />
              </div>

              <button type="submit" className="btn-primary form-submit-btn">
                Create Alert
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
