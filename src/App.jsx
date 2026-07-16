import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Preview from './components/Preview';
import Features from './components/Features';
import WhyGotham from './components/WhyGotham';
import Stats from './components/Stats';
import CTA from './components/CTA';
import Footer from './components/Footer';

// ponytail: layout component simply assembling the structured sections of the landing page.
function App() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <div className="thin-divider"></div>
        <Preview />
        <div className="thin-divider"></div>
        <Features />
        <WhyGotham />
        <Stats />
        <CTA />
      </main>
      <Footer />
    </>
  );
}

export default App;
