import React from 'react';
import { Ruler, Box, Network, PenTool, Calculator } from 'lucide-react';

const Services = () => {
  const capabilities = [
    {
      mod: "MOD.01 // DRAFTING",
      icon: Ruler,
      title: "2D Drafting & Planning",
      desc: "Approval-ready municipal sanction sets, architectural floor plans, working elevations, and cross-sections in DWG, PDF, and DXF formats.",
      tag: "APPROVAL READY DRAWINGS",
      image: "/images/plan-drafting.jpg",
      imageBadge: "APPROVAL READY DRAWINGS"
    },
    {
      mod: "MOD.02 // SPATIAL",
      icon: Box,
      title: "3D Modeling & Visualization",
      desc: "BIM coordinated digital twins, architectural exterior/interior rendering, clash detection, and construction phase walk-throughs at LOD 300 / 350.",
      tag: "PHOTO-REALISTIC 4K RENDERS",
      image: "/images/3d-visualization.jpg",
      imageBadge: "RENDER // 3D RESIDENTIAL BIM MODEL"
    },
    {
      mod: "MOD.03 // ANALYSIS",
      icon: Network,
      title: "Structural Design",
      desc: "Code-compliant foundation, isolated footings, shear wall, beam, slab, and composite steel calculations computed strictly under IS 456 and IS 800 standards.",
      tag: "STAAD.PRO & ETABS CALIBRATED",
      image: "/images/structural-analysis.jpg",
      imageBadge: "CALC // IS 456 & 800 STRUCTURAL DESIGN"
    },
    {
      mod: "MOD.04 // DETAILING",
      icon: PenTool,
      title: "Structural Drawings",
      desc: "Site-ready calculation sheets, anchorage nodes, rebar distribution schedules, and Bar Bending Schedules (BBS) engineered for zero-waste steel fabricators.",
      tag: "BAR BENDING SCHEDULES INCLUDED",
      image: "/images/structural-detailing.jpg",
      imageBadge: "SECT // REINFORCEMENT & REBAR BBS"
    },
    {
      mod: "MOD.05 // ESTIMATION",
      icon: Calculator,
      title: "Bill of Quantities (BOQ)",
      desc: "Granular cost estimation and itemized material takeoff sheets categorizing concrete volumetric sums, steel tonnage, masonry units, and contractor milestones.",
      tag: "PREVENTING MATERIAL OVERRUNS",
      image: "/images/boq-estimation.jpg",
      imageBadge: "BOQ // GRANULAR QUANTITY TAKEOFF"
    }
  ];

  const renderCard = (item, index) => {
    const IconComponent = item.icon;
    return (
      <div 
        key={index} 
        className="tech-card border border-borderline rounded-2xl bg-canvas p-6 flex flex-col justify-between space-y-6 h-full"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-steel">{item.mod}</span>
            <div className="w-8 h-8 rounded-lg bg-steel-light text-steel flex items-center justify-center">
              <IconComponent className="w-4 h-4" />
            </div>
          </div>

          {/* Real Deliverable Photo */}
          {item.image && (
            <div className="w-full h-44 sm:h-48 rounded-xl overflow-hidden border border-borderline/80 relative group/img bg-[#EFECE6] shadow-inner">
              <img 
                src={item.image} 
                alt={item.title} 
                loading="eager"
                decoding="async"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.dataset.fallbackTried) {
                    target.dataset.fallbackTried = '1';
                    // Try without leading slash or with leading slash
                    target.src = item.image.startsWith('/') ? item.image.slice(1) : '/' + item.image;
                  }
                }}
                className="w-full h-full object-cover object-center group-hover/img:scale-105 transition-transform duration-300" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60 pointer-events-none"></div>
              <span className="absolute bottom-2.5 left-2.5 text-[10px] font-mono font-medium text-white px-2 py-0.5 rounded bg-black/70 backdrop-blur-sm border border-white/20 pointer-events-none">
                {item.imageBadge}
              </span>
            </div>
          )}

          <h3 className="text-xl font-heading font-bold text-obsidian">{item.title}</h3>
          <p className="text-xs sm:text-sm text-[#44474E] leading-relaxed">{item.desc}</p>
        </div>

        <div className="pt-4 border-t border-borderline/70">
          <span className="font-mono text-[11px] font-semibold text-steel">{item.tag}</span>
        </div>
      </div>
    );
  };

  return (
    <section id="what-we-do" className="py-20 border-t border-borderline bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Section Header */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
          <div className="md:col-span-6 space-y-2">
            <div className="font-mono text-xs font-bold text-steel tracking-wider uppercase">[ 01 ] CORE CAPABILITIES</div>
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-obsidian tracking-tight">What We Do</h2>
          </div>
          <div className="md:col-span-6">
            <p className="text-sm sm:text-base text-[#44474E] leading-relaxed">
              Integrated architectural and structural engineering practice delivering precise technical deliverables from preliminary lines to physical handover.
            </p>
          </div>
        </div>

        {/* 5 Modular Capability Cards (Top 3 Cards + Bottom 2 Cards Centered) */}
        <div className="space-y-6">
          
          {/* Top Row: First 3 Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {capabilities.slice(0, 3).map((item, index) => renderCard(item, index))}
          </div>

          {/* Bottom Row: Last 2 Cards Centered */}
          <div className="flex flex-col md:flex-row justify-center items-stretch gap-6">
            <div className="w-full md:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]">
              {renderCard(capabilities[3], 3)}
            </div>
            <div className="w-full md:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]">
              {renderCard(capabilities[4], 4)}
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};

export default Services;
