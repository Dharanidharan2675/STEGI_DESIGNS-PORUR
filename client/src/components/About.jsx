import React from 'react';

const About = () => {
  const phases = [
    {
      phase: "PHASE 01",
      stg: "STG.I",
      title: "Understand & Plan",
      desc: "Requirement study, topographical soil analysis, spatial zoning, and preliminary 2D spatial layouts aligned with site orientation.",
      milestone: "Concept Approval"
    },
    {
      phase: "PHASE 02",
      stg: "STG.II",
      title: "Design & Document",
      desc: "Engineering structural computations, lateral seismic analysis, foundation modeling, and fully annotated municipal blueprints.",
      milestone: "Approved Structural Calc"
    },
    {
      phase: "PHASE 03",
      stg: "STG.III",
      title: "Visualise",
      desc: "3D dimensional spatial modeling and geometry verification to test, review, and approve every joint before breaking ground.",
      milestone: "3D Spatial Signoff"
    },
    {
      phase: "PHASE 04",
      stg: "STG.IV",
      title: "Estimate",
      desc: "Transparent, non-negotiable BOQ preparation with itemized contractor benchmarks, material specs, and procurement schedules.",
      milestone: "Comprehensive BOQ"
    },
    {
      phase: "PHASE 05",
      stg: "STG.V",
      title: "Build & Supervise",
      desc: "Turnkey construction oversight, regular shuttering and rebar inspections, and strict adherence to structural codes on site.",
      milestone: "Occupancy Handover"
    }
  ];

  return (
    <section id="how-we-work" className="py-20 border-t border-borderline bg-canvas">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Section Header */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
          <div className="md:col-span-6 space-y-2">
            <div className="font-mono text-xs font-bold text-steel tracking-wider uppercase">[ 02 ] SEQUENCE &amp; EXECUTION</div>
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-obsidian tracking-tight">How We Work</h2>
          </div>
          <div className="md:col-span-6">
            <p className="text-sm sm:text-base text-[#44474E] leading-relaxed">
              A disciplined 5-stage sequential roadmap ensuring complete transparency, structural safety, and financial control before and during site build.
            </p>
          </div>
        </div>

        {/* 5 Sequential Phase Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {phases.map((item, idx) => (
            <div key={idx} className="border border-borderline rounded-2xl bg-white p-5 flex flex-col justify-between space-y-6 shadow-sm">
              <div className="space-y-3">
                <div className="flex items-center justify-between font-mono text-xs text-steel font-bold">
                  <span>{item.phase}</span>
                  <span>{item.stg}</span>
                </div>
                <h3 className="text-base font-heading font-bold text-obsidian">{item.title}</h3>
                <p className="text-xs text-[#5C6470] leading-relaxed">{item.desc}</p>
              </div>
              <div className="pt-4 border-t border-borderline text-[11px]">
                <div className="font-mono uppercase text-[#74777F] text-[10px]">MILESTONE</div>
                <div className="font-semibold text-obsidian mt-0.5">{item.milestone}</div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default About;
