import React, { Component } from 'react';
import { AlertOctagon, Home, RotateCcw, Phone, ArrowLeft, Terminal } from 'lucide-react';

export const ErrorPage = ({ 
  code = '404', 
  title, 
  message, 
  error, 
  onReset 
}) => {
  const is404 = code === '404' || code === 404;

  const defaultTitle = is404 
    ? 'Blueprint Route Not Found' 
    : 'Unexpected Engineering Deviation';

  const defaultMessage = is404
    ? 'The requested architectural URL or specification sheet does not exist in our active project registry.'
    : 'A technical runtime execution fault occurred while rendering the architectural layout.';

  return (
    <div className="min-h-screen bg-canvas flex flex-col justify-between font-sans selection:bg-steel-light selection:text-steel relative overflow-hidden">
      
      {/* Background Blueprint Grid */}
      <div className="absolute inset-0 blueprint-grid opacity-40 pointer-events-none"></div>

      {/* Top Header */}
      <header className="relative z-10 border-b border-borderline bg-white/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 flex items-center justify-between">
        <a href="/" className="flex items-center gap-2.5 sm:gap-3 group">
          <div className="w-8 h-8 rounded-lg overflow-hidden border border-borderline bg-white flex items-center justify-center p-0.5 shadow-sm group-hover:border-steel transition">
            <img 
              src="/logo.png" 
              alt="STEGI Logo" 
              onError={(e) => {
                const target = e.currentTarget;
                if (!target.dataset.fallbackTried) {
                  target.dataset.fallbackTried = '1';
                  target.src = 'logo.png';
                }
              }}
              className="w-full h-full object-contain" 
            />
          </div>
          <div>
            <span className="font-heading font-bold text-xs sm:text-sm tracking-wider text-obsidian block leading-none">STEGI</span>
            <span className="font-mono text-[8px] sm:text-[9px] tracking-widest text-[#5C6470]">DESIGNS &amp; CONSTRUCTION</span>
          </div>
        </a>

        <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 rounded-full bg-steel-light border border-steel-border text-steel text-[10px] sm:text-xs font-mono">
          <span>FAULT DIAGNOSTIC</span>
        </div>
      </header>

      {/* Center Main Error Content */}
      <main className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-16 text-center space-y-6 sm:space-y-8 flex-grow flex flex-col justify-center items-center w-full">
        
        {/* Large Code Display with Icon */}
        <div className="relative">
          <div className="text-6xl sm:text-8xl lg:text-9xl font-mono font-bold tracking-tighter text-steel/20 select-none">
            {code}
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white border border-borderline flex items-center justify-center shadow-lg text-rose-600">
              <AlertOctagon className="w-7 h-7 sm:w-8 sm:h-8" />
            </div>
          </div>
        </div>

        {/* Text Copy */}
        <div className="space-y-2 sm:space-y-3 px-2">
          <span className="font-mono text-[10px] sm:text-xs font-bold text-steel uppercase tracking-widest">
            [ HTTP // {code} {is404 ? 'NOT FOUND' : 'RUNTIME FAULT'} ]
          </span>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-bold text-obsidian tracking-tight">
            {title || defaultTitle}
          </h1>
          <p className="text-xs sm:text-sm md:text-base text-[#44474E] max-w-lg leading-relaxed mx-auto">
            {message || defaultMessage}
          </p>
        </div>

        {/* Diagnostic Stack if available */}
        {error && (
          <div className="w-full max-w-lg p-3.5 sm:p-4 rounded-xl border border-borderline bg-[#191C1E] text-white shadow-md text-left font-mono text-[10px] sm:text-[11px] space-y-2 overflow-x-auto">
            <div className="flex items-center gap-2 text-rose-400 border-b border-gray-700 pb-2">
              <Terminal className="w-3.5 h-3.5" />
              <span>STACK TRACE / DIAGNOSTIC LOG</span>
            </div>
            <p className="text-gray-300 break-all">{error.toString()}</p>
          </div>
        )}

        {/* Navigation Action Buttons - Stacks on Mobile, inline on Tablet/Desktop */}
        <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3 w-full max-w-md">
          {onReset ? (
            <button
              onClick={onReset}
              className="w-full min-h-[44px] py-3 px-5 rounded-xl bg-obsidian hover:bg-black active:scale-[0.99] text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 shadow transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reload Blueprint</span>
            </button>
          ) : (
            <a
              href="/"
              className="w-full min-h-[44px] py-3 px-5 rounded-xl bg-obsidian hover:bg-black active:scale-[0.99] text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 shadow transition"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Practice Home</span>
            </a>
          )}

          <a
            href="tel:+919025136398"
            className="w-full min-h-[44px] py-3 px-5 rounded-xl border border-borderline bg-white hover:bg-gray-50 text-obsidian text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition"
          >
            <Phone className="w-3.5 h-3.5 text-steel" />
            <span>Consult Support</span>
          </a>
        </div>

        {/* Return Button */}
        <div>
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-1.5 text-xs font-mono text-[#5C6470] hover:text-obsidian underline underline-offset-2 transition py-1"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Return to previous view</span>
          </button>
        </div>

      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-borderline bg-white/70 py-3 sm:py-4 px-4 sm:px-6 text-center text-[10px] sm:text-xs font-mono text-[#74777F]">
        <span>STEGI Designs &amp; Construction &middot; Practice support: +91 90251 36398</span>
      </footer>

    </div>
  );
};

// React Error Boundary Class
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[STEGI React ErrorBoundary Caught]:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <ErrorPage 
          code="500" 
          error={this.state.error} 
          onReset={this.handleReset}
        />
      );
    }
    return this.props.children;
  }
}

export default ErrorPage;
