import React from 'react';

const SkeletonLoader = () => {
  return (
    <div className="min-h-screen bg-canvas flex flex-col font-sans relative overflow-hidden select-none">
      
      {/* Top Architectural Progress Line */}
      <div className="h-1 w-full bg-steel/20 overflow-hidden relative">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-steel to-transparent animate-shimmer"></div>
      </div>

      {/* Responsive Skeleton Navbar */}
      <header className="border-b border-borderline bg-white/80 py-3.5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-steel-light/70 animate-pulse border border-steel-border/50 shrink-0"></div>
            <div className="space-y-1.5">
              <div className="h-3 sm:h-3.5 w-20 sm:w-24 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-2 w-28 sm:w-36 bg-gray-100 rounded animate-pulse"></div>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-5 lg:gap-6">
            <div className="h-3 w-14 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-3 w-16 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-3 w-14 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-3 w-20 bg-gray-200 rounded animate-pulse"></div>
          </div>
          <div className="h-8 sm:h-9 w-24 sm:w-28 bg-steel/20 rounded-lg animate-pulse shrink-0"></div>
        </div>
      </header>

      {/* Main Skeleton Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16 flex-grow w-full space-y-10 sm:space-y-14">
        
        {/* Hero Grid: Single column on mobile, 12 cols on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          
          {/* Left Hero Content */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-6">
            <div className="h-5 w-36 sm:w-44 bg-steel-light rounded-full animate-pulse border border-steel-border/40"></div>
            
            <div className="space-y-2.5 sm:space-y-3">
              <div className="h-8 sm:h-11 lg:h-12 w-full bg-gray-200 rounded-lg animate-pulse"></div>
              <div className="h-8 sm:h-11 lg:h-12 w-4/5 bg-gray-200 rounded-lg animate-pulse"></div>
            </div>

            <div className="space-y-2 pt-1 sm:pt-2">
              <div className="h-3.5 sm:h-4 w-full bg-gray-100 rounded animate-pulse"></div>
              <div className="h-3.5 sm:h-4 w-5/6 bg-gray-100 rounded animate-pulse"></div>
              <div className="h-3.5 sm:h-4 w-2/3 bg-gray-100 rounded animate-pulse"></div>
            </div>

            <div className="flex flex-wrap gap-3 sm:gap-4 pt-2 sm:pt-4">
              <div className="h-10 sm:h-12 w-32 sm:w-40 bg-obsidian/30 rounded-xl animate-pulse"></div>
              <div className="h-10 sm:h-12 w-28 sm:w-36 bg-gray-200 rounded-xl animate-pulse"></div>
            </div>

            {/* Metric Pills */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-4 sm:pt-6 border-t border-borderline/60">
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-1.5">
                  <div className="h-5 sm:h-6 w-12 sm:w-16 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-2 sm:h-2.5 w-16 sm:w-20 bg-gray-100 rounded animate-pulse"></div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Blueprint Frame */}
          <div className="lg:col-span-5 w-full">
            <div className="border border-borderline rounded-2xl bg-white p-3.5 sm:p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-borderline">
                <div className="h-3 w-28 sm:w-32 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-3 w-16 sm:w-20 bg-gray-100 rounded animate-pulse"></div>
              </div>
              
              <div className="relative aspect-[4/5] max-h-[340px] sm:max-h-[420px] w-full rounded-xl bg-steel-light/30 border border-steel-border/50 overflow-hidden flex items-center justify-center">
                <div className="absolute inset-0 blueprint-grid opacity-50"></div>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer"></div>
                <div className="text-steel/40 font-mono text-[11px] sm:text-xs flex flex-col items-center gap-2 p-4 text-center">
                  <div className="w-12 h-12 rounded-xl border border-steel/30 flex items-center justify-center bg-white/40">
                    <span className="text-xs font-bold font-mono tracking-widest text-steel/60">STEGI</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="h-3 w-24 sm:w-28 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-3 w-16 sm:w-20 bg-gray-100 rounded animate-pulse"></div>
              </div>
            </div>
          </div>

        </div>

        {/* Modular Cards Row */}
        <div className="space-y-4 sm:space-y-6 pt-2 sm:pt-4">
          <div className="h-4 w-40 sm:w-48 bg-steel-light rounded animate-pulse"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="border border-borderline rounded-2xl bg-white p-5 sm:p-6 space-y-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="h-3 w-20 sm:w-24 bg-gray-200 rounded animate-pulse"></div>
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-steel-light/50 animate-pulse"></div>
                </div>
                <div className="h-32 sm:h-36 w-full rounded-xl bg-gray-100 animate-pulse"></div>
                <div className="h-4 sm:h-5 w-3/4 bg-gray-200 rounded animate-pulse"></div>
                <div className="space-y-1.5">
                  <div className="h-2.5 sm:h-3 w-full bg-gray-100 rounded animate-pulse"></div>
                  <div className="h-2.5 sm:h-3 w-4/5 bg-gray-100 rounded animate-pulse"></div>
                </div>
                <div className="pt-2 border-t border-borderline">
                  <div className="h-2.5 sm:h-3 w-28 sm:w-32 bg-steel-light rounded animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </main>

    </div>
  );
};

export default SkeletonLoader;
