import React, { useState } from 'react';
import './PortfolioPanel.css';
import { INITIAL_HOLDINGS } from '../../constants/mockTerminalData';

export default function PortfolioPanel() {
  const [holdings, setHoldings] = useState(INITIAL_HOLDINGS);
  const [coinInput, setCoinInput] = useState('BTC');
  const [amountInput, setAmountInput] = useState('');
  const [buyPriceInput, setBuyPriceInput] = useState('');

  // Handle adding new holdings
  const handleAddHolding = (e) => {
    e.preventDefault();
    if (!amountInput || !buyPriceInput || isNaN(amountInput) || isNaN(buyPriceInput)) {
      alert("Please enter valid positive numbers for amount and buy price.");
      return;
    }

    const amt = parseFloat(amountInput);
    const price = parseFloat(buyPriceInput);

    // Hardcode current prices for ease of simulation
    const currentPrices = { BTC: 68250.12, ETH: 3540.80, SOL: 148.25, LINK: 15.65 };
    const curPrice = currentPrices[coinInput] || price; // default to buy price if coin not in list

    const existingIdx = holdings.findIndex(h => h.symbol === coinInput);
    if (existingIdx >= 0) {
      // average out the holdings
      const updated = [...holdings];
      const prev = updated[existingIdx];
      const newAmt = prev.amount + amt;
      const newAvg = (prev.amount * prev.avgBuyPrice + amt * price) / newAmt;
      updated[existingIdx] = {
        ...prev,
        amount: newAmt,
        avgBuyPrice: newAvg,
        currentPrice: curPrice
      };
      setHoldings(updated);
    } else {
      const names = { BTC: "Bitcoin", ETH: "Ethereum", SOL: "Solana", LINK: "Chainlink" };
      setHoldings([...holdings, {
        symbol: coinInput,
        name: names[coinInput] || coinInput,
        amount: amt,
        avgBuyPrice: price,
        currentPrice: curPrice
      }]);
    }

    // Reset inputs
    setAmountInput('');
    setBuyPriceInput('');
  };

  const handleDeleteHolding = (symbol) => {
    setHoldings(holdings.filter(h => h.symbol !== symbol));
  };

  // Calculations
  const totalValue = holdings.reduce((sum, h) => sum + h.amount * h.currentPrice, 0);
  const totalCost = holdings.reduce((sum, h) => sum + h.amount * h.avgBuyPrice, 0);
  const totalPnL = totalValue - totalCost;
  const totalPnLPct = totalCost > 0 ? (totalPnL / totalCost) * 100 : 0;

  return (
    <div className="portfolio-panel">
      {/* Aggregate Stats cards */}
      <div className="portfolio-summary font-mono">
        <div className="summary-card">
          <span className="label">Total Value</span>
          <span className="value">${totalValue.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
        </div>
        <div className="summary-card">
          <span className="label">Total Profit/Loss</span>
          <span className={`value ${totalPnL >= 0 ? 'up' : 'down'}`}>
            {totalPnL >= 0 ? '+' : ''}${totalPnL.toLocaleString(undefined, {minimumFractionDigits: 2})} ({totalPnLPct.toFixed(2)}%)
          </span>
        </div>
      </div>

      <div className="portfolio-workspace">
        {/* Left Side: Holdings Table */}
        <div className="holdings-table-card">
          <h3 className="panel-title font-heading">Asset Holdings</h3>
          
          <div className="holdings-table-wrapper">
            {holdings.length > 0 ? (
              <table className="holdings-table">
                <thead>
                  <tr className="font-heading">
                    <th>Asset</th>
                    <th>Amount</th>
                    <th>Avg Buy Price</th>
                    <th>Current Price</th>
                    <th>Current Value</th>
                    <th>PnL</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {holdings.map((h, i) => {
                    const value = h.amount * h.currentPrice;
                    const cost = h.amount * h.avgBuyPrice;
                    const pnl = value - cost;
                    const pnlPct = (pnl / cost) * 100;

                    return (
                      <tr key={i} className="holding-row">
                        <td>
                          <div className="coin-info">
                            <span className="coin-symbol font-heading">{h.symbol}</span>
                            <span className="coin-name">{h.name}</span>
                          </div>
                        </td>
                        <td className="font-mono">{h.amount}</td>
                        <td className="font-mono">${h.avgBuyPrice.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                        <td className="font-mono">${h.currentPrice.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                        <td className="font-mono">${value.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                        <td className={`font-mono ${pnl >= 0 ? 'up' : 'down'}`}>
                          {pnl >= 0 ? '+' : ''}{pnlPct.toFixed(2)}%<br />
                          <span className="small-pnl">${pnl.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                        </td>
                        <td>
                          <button onClick={() => handleDeleteHolding(h.symbol)} className="btn-delete font-mono" title="Remove Asset">
                            ✕
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div className="portfolio-empty-state font-mono">
                No holdings tracked yet. Use the add panel to populate your portfolio.
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Manual input Form */}
        <div className="add-holding-card">
          <h3 className="panel-title font-heading">Add Transaction</h3>
          
          <form onSubmit={handleAddHolding} className="add-holding-form font-heading">
            <div className="form-group">
              <label>Asset:</label>
              <select value={coinInput} onChange={(e) => setCoinInput(e.target.value)} className="form-select">
                <option value="BTC">BTC (Bitcoin)</option>
                <option value="ETH">ETH (Ethereum)</option>
                <option value="SOL">SOL (Solana)</option>
                <option value="LINK">LINK (Chainlink)</option>
              </select>
            </div>

            <div className="form-group">
              <label>Amount:</label>
              <input 
                type="text" 
                placeholder="e.g. 0.5" 
                value={amountInput} 
                onChange={(e) => setAmountInput(e.target.value)}
                className="form-input" 
                required
              />
            </div>

            <div className="form-group">
              <label>Buy Price (USD):</label>
              <input 
                type="text" 
                placeholder="e.g. 62000" 
                value={buyPriceInput} 
                onChange={(e) => setBuyPriceInput(e.target.value)}
                className="form-input" 
                required
              />
            </div>

            <button type="submit" className="btn-primary form-submit-btn">
              Add Transaction
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
