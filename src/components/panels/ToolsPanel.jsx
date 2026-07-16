import React, { useState } from 'react';
import './ToolsPanel.css';

export default function ToolsPanel() {
  // PnL Calculator state
  const [pnlDir, setPnlDir] = useState('long');
  const [entryPrice, setEntryPrice] = useState('');
  const [exitPrice, setExitPrice] = useState('');
  const [tradeSize, setTradeSize] = useState('');
  const [leverage, setLeverage] = useState('1');

  // Position Size state
  const [accountSize, setAccountSize] = useState('');
  const [riskPct, setRiskPct] = useState('1');
  const [stopLossPct, setStopLossPct] = useState('');

  // PnL Calculations
  let grossPnL = 0;
  let pnlRoi = 0;

  if (entryPrice && exitPrice && tradeSize && !isNaN(entryPrice) && !isNaN(exitPrice) && !isNaN(tradeSize)) {
    const entry = parseFloat(entryPrice);
    const exit = parseFloat(exitPrice);
    const size = parseFloat(tradeSize);
    const lev = parseFloat(leverage);

    const priceDiff = pnlDir === 'long' ? (exit - entry) : (entry - exit);
    
    // Position Size in base currency = size / entry
    // PnL = size * (priceDiff / entry)
    grossPnL = size * (priceDiff / entry) * lev;
    pnlRoi = (priceDiff / entry) * 100 * lev;
  }

  // Position Size Calculations
  let maxRiskAmt = 0;
  let recommendedPosSize = 0;

  if (accountSize && stopLossPct && !isNaN(accountSize) && !isNaN(stopLossPct)) {
    const acc = parseFloat(accountSize);
    const rPct = parseFloat(riskPct);
    const sl = parseFloat(stopLossPct);

    if (sl > 0) {
      maxRiskAmt = (acc * rPct) / 100;
      recommendedPosSize = maxRiskAmt / (sl / 100);
    }
  }

  return (
    <div className="tools-panel">
      <div className="tools-grid">
        
        {/* Widget 1: PnL Calculator */}
        <div className="tools-card">
          <h3 className="panel-title font-heading">PnL Calculator</h3>
          
          <div className="trade-direction-toggle font-heading">
            <button 
              type="button" 
              onClick={() => setPnlDir('long')}
              className={`dir-btn long ${pnlDir === 'long' ? 'active' : ''}`}
            >
              LONG
            </button>
            <button 
              type="button" 
              onClick={() => setPnlDir('short')}
              className={`dir-btn short ${pnlDir === 'short' ? 'active' : ''}`}
            >
              SHORT
            </button>
          </div>

          <div className="tools-form font-heading">
            <div className="form-group">
              <label>Entry Price ($):</label>
              <input 
                type="text" 
                placeholder="e.g. 64000" 
                value={entryPrice}
                onChange={(e) => setEntryPrice(e.target.value)}
                className="form-input" 
              />
            </div>

            <div className="form-group">
              <label>Exit Price ($):</label>
              <input 
                type="text" 
                placeholder="e.g. 66000" 
                value={exitPrice}
                onChange={(e) => setExitPrice(e.target.value)}
                className="form-input" 
              />
            </div>

            <div className="form-group">
              <label>Margin size ($):</label>
              <input 
                type="text" 
                placeholder="e.g. 1000" 
                value={tradeSize}
                onChange={(e) => setTradeSize(e.target.value)}
                className="form-input" 
              />
            </div>

            <div className="form-group">
              <label>Leverage:</label>
              <select value={leverage} onChange={(e) => setLeverage(e.target.value)} className="form-select">
                <option value="1">1x (Spot)</option>
                <option value="5">5x</option>
                <option value="10">10x</option>
                <option value="25">25x</option>
                <option value="50">50x</option>
              </select>
            </div>
          </div>

          {/* Result Block */}
          <div className="tools-results font-mono">
            <div className="result-row">
              <span className="label">Estimated PnL:</span>
              <span className={`value ${grossPnL >= 0 ? 'up' : 'down'}`}>
                {grossPnL >= 0 ? '+' : ''}${grossPnL.toLocaleString(undefined, {minimumFractionDigits: 2})}
              </span>
            </div>
            <div className="result-row">
              <span className="label">Return on Investment (ROI):</span>
              <span className={`value ${pnlRoi >= 0 ? 'up' : 'down'}`}>
                {pnlRoi >= 0 ? '+' : ''}{pnlRoi.toFixed(2)}%
              </span>
            </div>
          </div>
        </div>

        {/* Widget 2: Position Size Calculator */}
        <div className="tools-card">
          <h3 className="panel-title font-heading">Position Size Calculator</h3>
          
          <div className="tools-form font-heading position-form">
            <div className="form-group">
              <label>Account Balance ($):</label>
              <input 
                type="text" 
                placeholder="e.g. 10000" 
                value={accountSize}
                onChange={(e) => setAccountSize(e.target.value)}
                className="form-input" 
              />
            </div>

            <div className="form-group">
              <label>Risk Percentage (%):</label>
              <select value={riskPct} onChange={(e) => setRiskPct(e.target.value)} className="form-select">
                <option value="0.5">0.5% (Conservative)</option>
                <option value="1">1% (Standard)</option>
                <option value="2">2% (Aggressive)</option>
                <option value="5">5% (High Risk)</option>
              </select>
            </div>

            <div className="form-group">
              <label>Stop Loss (%):</label>
              <input 
                type="text" 
                placeholder="e.g. 5" 
                value={stopLossPct}
                onChange={(e) => setStopLossPct(e.target.value)}
                className="form-input" 
              />
            </div>
          </div>

          {/* Result Block */}
          <div className="tools-results font-mono">
            <div className="result-row">
              <span className="label">Max Risk Amount:</span>
              <span className="value text-gradient-yellow">${maxRiskAmt.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
            </div>
            <div className="result-row">
              <span className="label">Rec. Position Value:</span>
              <span className="value text-gradient-yellow">${recommendedPosSize.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
