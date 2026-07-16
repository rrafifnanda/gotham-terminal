import React, { useState } from 'react';
import './App.css';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Preview from './components/Preview';
import Features from './components/Features';
import WhyGotham from './components/WhyGotham';
import Stats from './components/Stats';
import CTA from './components/CTA';
import Footer from './components/Footer';

// Terminal surfaces
import TerminalTopBar from './components/TerminalTopBar';
import TerminalSideNav from './components/TerminalSideNav';

// Panels
import OverviewPanel from './components/panels/OverviewPanel';
import MarketPanel from './components/panels/MarketPanel';
import NewsPanel from './components/panels/NewsPanel';
import WhalePanel from './components/panels/WhalePanel';
import PortfolioPanel from './components/panels/PortfolioPanel';
import AlertsPanel from './components/panels/AlertsPanel';
import ToolsPanel from './components/panels/ToolsPanel';
import ScreenerPanel from './components/panels/ScreenerPanel';

export default function App() {
  const [view, setView] = useState('landing'); // 'landing' or 'terminal'
  const [activeTab, setActiveTab] = useState('overview'); // overview, market, news, whale, portfolio, alerts, tools, screener

  const handleLaunchTerminal = () => {
    setView('terminal');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleExitTerminal = () => {
    setView('landing');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  if (view === 'terminal') {
    return (
      <div className="terminal-app-container">
        <TerminalTopBar onExit={handleExitTerminal} onNavigateTab={setActiveTab} />
        <div className="terminal-body-wrapper">
          <TerminalSideNav activeTab={activeTab} setActiveTab={setActiveTab} />
          <main className="terminal-main-panel">
            {activeTab === 'overview' && <OverviewPanel onNavigateTab={setActiveTab} />}
            {activeTab === 'market' && <MarketPanel />}
            {activeTab === 'news' && <NewsPanel />}
            {activeTab === 'whale' && <WhalePanel />}
            {activeTab === 'portfolio' && <PortfolioPanel />}
            {activeTab === 'alerts' && <AlertsPanel />}
            {activeTab === 'tools' && <ToolsPanel />}
            {activeTab === 'screener' && <ScreenerPanel />}
          </main>
        </div>
      </div>
    );
  }

  // Otherwise render Landing Page
  return (
    <>
      <Navbar onLaunch={handleLaunchTerminal} />
      <main>
        <Hero onLaunch={handleLaunchTerminal} />
        <div className="thin-divider"></div>
        <Preview onLaunch={handleLaunchTerminal} />
        <div className="thin-divider"></div>
        <Features />
        <WhyGotham />
        <Stats />
        <CTA onLaunch={handleLaunchTerminal} />
      </main>
      <Footer />
    </>
  );
}
