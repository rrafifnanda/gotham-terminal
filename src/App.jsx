import React, { useState, useEffect } from 'react';
import './App.css';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Preview from './components/Preview';
import Features from './components/Features';
import WhyGotham from './components/WhyGotham';
import Stats from './components/Stats';
import CTA from './components/CTA';
import Footer from './components/Footer';

// Services
import { apiService } from './services/apiService';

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
  
  // Pre-fetched dashboard data
  const [terminalData, setTerminalData] = useState(null);
  const [marketStats, setMarketStats] = useState(null);
  const [showSyncingScreen, setShowSyncingScreen] = useState(false);

  // Background Pre-fetching starts immediately when the application mounts
  useEffect(() => {
    let active = true;
    const fetchGlobalData = async () => {
      const overviewRes = await apiService.getOverviewData();
      const statsRes = await apiService.getMarketStats();
      if (active) {
        setTerminalData(overviewRes);
        setMarketStats(statsRes.globalStats);
      }
    };
    fetchGlobalData();
    // Poll every 15 seconds as per Spec 7 to keep data fresh globally
    const interval = setInterval(fetchGlobalData, 15000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const handleLaunchTerminal = () => {
    if (!terminalData || !marketStats) {
      // If data is not yet available, show a secure syncing status page
      setShowSyncingScreen(true);
      
      const checkInterval = setInterval(() => {
        if (terminalData && marketStats) {
          clearInterval(checkInterval);
          setShowSyncingScreen(false);
          setView('terminal');
          window.scrollTo({ top: 0, behavior: 'instant' });
        }
      }, 100);

      // Fallback timeout to prevent being stuck if APIs fail
      setTimeout(() => {
        clearInterval(checkInterval);
        setShowSyncingScreen(false);
        setView('terminal');
        window.scrollTo({ top: 0, behavior: 'instant' });
      }, 3500);
    } else {
      setView('terminal');
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  const handleExitTerminal = () => {
    setView('landing');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  if (showSyncingScreen) {
    return (
      <div className="fullscreen-sync font-mono">
        <div className="panel-loading-spinner"></div>
        <span>CONNECTING TO SECURE GOTHAM DATA FEED...</span>
      </div>
    );
  }

  if (view === 'terminal') {
    return (
      <div className="terminal-app-container">
        <TerminalTopBar 
          onExit={handleExitTerminal} 
          onNavigateTab={setActiveTab} 
          coinsList={terminalData?.tickers || []} 
        />
        <div className="terminal-body-wrapper">
          <TerminalSideNav activeTab={activeTab} setActiveTab={setActiveTab} />
          <main className="terminal-main-panel">
            {activeTab === 'overview' && (
              <OverviewPanel 
                onNavigateTab={setActiveTab} 
                data={terminalData} 
                globalStats={marketStats} 
              />
            )}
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
