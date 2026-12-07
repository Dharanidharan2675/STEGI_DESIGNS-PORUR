import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Services from './components/Services';
import About from './components/About';
import CareerForm from './components/CareerForm';
import Projects from './components/Projects';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import FloatingMobileBar from './components/FloatingMobileBar';
import SkeletonLoader from './components/SkeletonLoader';
import NoNetworkPage from './components/NoNetworkPage';
import ErrorPage, { ErrorBoundary } from './components/ErrorPage';

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    // Show architectural blueprint skeleton loading on initial mount
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 700);

    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handleLocationChange);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('popstate', handleLocationChange);
    };
  }, []);

  // 404 Route Check for unknown paths (e.g. /404, /not-found, /random)
  const is404 = currentPath !== '/' && currentPath !== '/index.html' && !currentPath.startsWith('/#');

  if (is404) {
    return (
      <ErrorBoundary>
        <NoNetworkPage />
        <ErrorPage code="404" />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      {/* Real-time Network Disconnect / Offline Screen */}
      <NoNetworkPage />

      {isLoading ? (
        /* Blueprint Shimmer Skeleton Loading Screen */
        <SkeletonLoader />
      ) : (
        /* Full Architectural Practice Application */
        <div className="min-h-screen flex flex-col bg-canvas text-obsidian font-sans selection:bg-steel-light selection:text-steel animate-in fade-in duration-300">
          <Navbar />

          <main className="flex-grow">
            <Hero />
            {/* [ 01 ] Core Capabilities — What We Do */}
            <Services />
            {/* [ 02 ] Sequence & Execution — How We Work */}
            <About />
            
            {/* [ 04 ] Curated Scopes & Engagement — Service Packages */}
            <Projects />
            {/* [ 03 ] Career Opportunities — Careers at Stegi */}
            <CareerForm />
            {/* [ 05 ] Communication & Intake — Tell Us About Your Project */}
            <ContactSection />
          </main>

          <Footer />
          <FloatingMobileBar />
        </div>
      )}
    </ErrorBoundary>
  );
}
