import React from 'react';
import { ArrowDown, ArrowUpRight, Phone } from 'lucide-react';

const Hero = () => {
  return (
    <section className="relative pt-12 pb-20 lg:pt-16 lg:pb-28 overflow-hidden bg-canvas">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Hero Text & Actions */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Pill Badge: STEGI DESIGNS & CONSTRUCTION */}
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full border border-steel-border bg-white text-xs font-mono text-steel shadow-sm">
              <img 
                src="/logo.png" 
                alt="STEGI" 
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.dataset.fallbackTried) {
                    target.dataset.fallbackTried = '1';
                    target.src = 'logo.png';
                  }
                }}
                className="w-4 h-4 rounded object-contain" 
              />
              <span className="tracking-wider uppercase font-semibold">STEGI DESIGNS &amp; CONSTRUCTION</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-bold text-obsidian tracking-tight leading-[1.12]">
              From first sketch to<br />
              <span className="font-serif italic font-normal text-steel">finished structure.</span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-[#44474E] max-w-xl leading-relaxed">
              Chennai-based civil &amp; architectural engineering firm. Turning concepts into fully engineered, estimated, and buildable structures with uncompromising rigor.
            </p>

            {/* Hero CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a 
                href="#what-we-do" 
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-obsidian hover:bg-black text-white text-sm font-semibold transition-all shadow-sm"
              >
                <span>Explore What We Do</span>
                <ArrowDown className="w-4 h-4" />
              </a>

              <a 
                href="#contact" 
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-borderline bg-white hover:bg-gray-50 text-obsidian text-sm font-semibold transition-all shadow-sm hover:border-steel"
              >
                <span>Contact Us</span>
                <ArrowUpRight className="w-4 h-4 text-steel" />
              </a>

              <a 
                href="tel:+919025136398" 
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-borderline bg-white hover:bg-gray-50 text-obsidian text-sm font-semibold transition-all shadow-sm hover:border-steel"
              >
                <Phone className="w-4 h-4 text-steel" />
                <span>Call Us</span>
              </a>
            </div>

          </div>

          {/* Right Column: Website Landing Image (Contemporary Residence Design & Build) */}
          <div className="lg:col-span-5">
            <div className="border border-borderline rounded-2xl bg-white p-3.5 sm:p-4 shadow-lg space-y-3 group">
              
              {/* Header: Project Identification */}
              <div className="flex items-center justify-between border-b border-borderline pb-2.5 text-xs font-mono">
                <span className="font-bold text-steel flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  PRJ // ARCHITECTURAL SHOWCASE
                </span>
                <span className="text-[#74777F] uppercase text-[11px]">RESIDENTIAL &middot; COMPLETED</span>
              </div>

              {/* High-Resolution Landing Image */}
              <div className="relative rounded-xl overflow-hidden aspect-[4/5] max-h-[460px] w-full bg-[#EFECE6] border border-borderline/80 shadow-inner">
                <img 
                  src="/images/hero-villa.jpg" 
                  alt="STEGI Contemporary Residence" 
                  loading="eager"
                  decoding="async"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (!target.dataset.fallbackTried) {
                      target.dataset.fallbackTried = '1';
                      target.src = 'images/hero-villa.jpg';
                    }
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-70 pointer-events-none"></div>
                
                {/* Overlay Metadata */}
                <div className="absolute bottom-3 right-3 flex items-center text-white text-xs font-mono pointer-events-none">
                  <span className="px-2.5 py-1 rounded-md bg-steel/90 backdrop-blur-md text-[10px] uppercase font-bold tracking-wider">
                    TURNKEY
                  </span>
                </div>
              </div>

              {/* Card Footer */}
              <div className="flex items-center justify-between text-xs font-mono font-medium text-steel pt-1 px-1">
                <span>CONTEMPORARY RESIDENCE</span>
                <span className="text-[#5C6470]">VILLA SHOWCASE</span>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Hero;
