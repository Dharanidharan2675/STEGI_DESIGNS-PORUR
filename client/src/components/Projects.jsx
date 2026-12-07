import React from 'react';
import { Layers, ShieldCheck, Sparkles, CheckCircle2, CheckCircle, Wrench, FileText } from 'lucide-react';

const WhatsAppIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2ZM12.05 20.15C10.56 20.15 9.11 19.75 7.85 19L7.55 18.82L4.43 19.64L5.26 16.59L5.06 16.28C4.24 14.97 3.81 13.46 3.81 11.91C3.81 7.37 7.5 3.68 12.05 3.68C14.25 3.68 16.32 4.54 17.88 6.1C19.44 7.66 20.29 9.72 20.29 11.92C20.28 16.46 16.59 20.15 12.05 20.15ZM16.57 14.33C16.32 14.2 15.1 13.6 14.87 13.52C14.65 13.43 14.48 13.39 14.32 13.64C14.15 13.88 13.68 14.44 13.53 14.6C13.39 14.77 13.25 14.79 13 14.66C12.75 14.54 11.96 14.28 11.02 13.44C10.28 12.79 9.78 11.98 9.64 11.73C9.49 11.48 9.62 11.35 9.75 11.23C9.86 11.12 10 10.96 10.12 10.81C10.25 10.67 10.29 10.56 10.37 10.4C10.45 10.23 10.41 10.09 10.35 9.96C10.29 9.84 9.8 8.63 9.59 8.13C9.39 7.65 9.19 7.71 9.04 7.71C8.9 7.7 8.73 7.7 8.57 7.7C8.4 7.7 8.13 7.76 7.9 8.01C7.67 8.26 7.02 8.87 7.02 10.11C7.02 11.35 7.92 12.54 8.05 12.71C8.17 12.87 9.83 15.44 12.37 16.53C12.97 16.79 13.44 16.95 13.81 17.07C14.42 17.26 14.97 17.23 15.41 17.17C15.9 17.09 16.92 16.55 17.13 15.97C17.34 15.39 17.34 14.9 17.28 14.79C17.21 14.69 17.05 14.63 16.8 14.51L16.57 14.33Z"/>
  </svg>
);

const Projects = () => {
  const handleSelectPackage = (serviceName) => {
    window.dispatchEvent(new CustomEvent('select-service', { detail: serviceName }));
  };

  const getWhatsAppPackageUrl = (pkg) => {
    let msg = '';
    if (pkg === 'basic') {
      msg = `Hello STEGI Designs & Construction,\n\nI would like to enquire about the *Basic Package* for my home:\n\n*Package:* Basic Package\n*Focus:* Plan and visualise your home\n\n*Included Deliverables:*\n✓ 2D House Plan (Floor-wise layouts for every level)\n✓ 3D Modelling (See before it is built):\n  • Front elevation\n  • 3D plan\n  • 3D walkthrough video\n\nPlease let me know the pricing, timeline, and next steps for my project.`;
    } else if (pkg === 'premium') {
      msg = `Hello STEGI Designs & Construction,\n\nI would like to enquire about the *Premium Package (Most Complete)* for my home:\n\n*Package:* Premium Package // All-Inclusive\n*Focus:* Complete service from design to key handover\n*Scope Note:* Everything in Standard, plus turnkey construction.\n\n*Included Deliverables:*\n✓ 2D House Plan: Floor-wise layouts for every level\n✓ 3D Modelling: Front elevation, 3D plan & 3D walkthrough video\n✓ Structural Design: Safe, code-compliant foundation, columns, beams & slabs engineering calculation sheets & stability certificate for approval\n✓ Estimation (BOQ): Granular quantity estimation of construction materials\n✓ Turnkey Construction:\n  • Construction of the designed structure, managed end to end\n  • From Bhoomi Pooja to key handover\n\nPlease share details on turnkey cost estimation, execution timeline, and site consultation.`;
    } else if (pkg === 'standard') {
      msg = `Hello STEGI Designs & Construction,\n\nI would like to enquire about the *Standard Package* for my home:\n\n*Package:* Standard Package\n*Focus:* Design, drawings and cost estimate, ready for approval\n*Scope Note:* Everything in Basic, plus structural design and estimation.\n\n*Included Deliverables:*\n✓ 2D House Plan: Floor-wise layouts for every level\n✓ 3D Modelling: Front elevation, 3D plan & 3D walkthrough video\n✓ Structural Design (Safe, code-compliant):\n  • Design and analysis of foundations, columns, beams and slabs\n  • Structural drawings and calculation sheets\n  • Structural stability certificate for approval\n  • Support for approval queries and corrections\n✓ Estimation (BOQ):\n  • Quantity estimation of construction materials\n  • (Excludes electrical and plumbing work)\n\nPlease share the quote, approval drawings process, and turnaround time for my project.`;
    } else {
      msg = `Hello STEGI Designs & Construction,\n\nI would like to enquire about a *Particular Service* for my project:\n\n*Services Needed:* [2D House Plan / 3D Walkthrough / Structural Design / Estimation (BOQ) / Turnkey Construction]\n\nPlease get in touch with me regarding my requirement.`;
    }
    return `https://wa.me/919025136398?text=${encodeURIComponent(msg)}`;
  };

  return (
    <section id="packages" className="py-20 border-t border-borderline bg-canvas">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Section Header */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
          <div className="md:col-span-7 space-y-2">
            <div className="font-mono text-xs font-bold text-steel tracking-wider uppercase">[ 03 ] OUR PACKAGES</div>
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-obsidian tracking-tight">Packages Built Around Your Home</h2>
            <p className="text-sm font-medium text-[#44474E]">
              Choose the stage you need, from planning and visualisation to a fully managed build.
            </p>
          </div>
          <div className="md:col-span-5">
            <p className="text-sm sm:text-base text-[#44474E] leading-relaxed">
              Each package includes everything in the one before it. Choose whether to submit via our online enquiry form or chat instantly on WhatsApp.
            </p>
          </div>
        </div>

        {/* 3 Tier Package Cards — Premium in Center */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          
          {/* 1. Basic Package (Left) */}
          <div className="border border-borderline rounded-2xl bg-white p-6 sm:p-7 flex flex-col justify-between space-y-6 shadow-sm hover:border-steel/60 transition-colors">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#74777F]">PACKAGE 01</span>
                <div className="w-8 h-8 rounded-lg bg-steel-light text-steel flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
              </div>

              <div>
                <h3 className="text-2xl font-heading font-bold text-obsidian">Basic Package</h3>
                <p className="text-xs sm:text-sm text-[#44474E] font-medium mt-1">Plan and visualise your home</p>
              </div>

              <div className="space-y-4 pt-3 border-t border-borderline text-xs">
                
                {/* 2D House Plan */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-obsidian uppercase">2D House Plan</span>
                    <span className="text-[10px] font-mono text-[#5C6470]">Floor-wise layouts</span>
                  </div>
                  <ul className="space-y-1.5 text-[#44474E]">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-steel shrink-0 mt-0.5" />
                      <span>Floor-wise plans for every level</span>
                    </li>
                  </ul>
                </div>

                {/* 3D Modelling */}
                <div className="space-y-1.5 pt-2 border-t border-borderline/60">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-obsidian uppercase">3D Modelling</span>
                    <span className="text-[10px] font-mono text-[#5C6470]">See before it is built</span>
                  </div>
                  <ul className="space-y-1.5 text-[#44474E]">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-steel shrink-0 mt-0.5" />
                      <span>Front elevation</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-steel shrink-0 mt-0.5" />
                      <span>3D plan</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-steel shrink-0 mt-0.5" />
                      <span>3D walkthrough video</span>
                    </li>
                  </ul>
                </div>

              </div>
            </div>

            {/* TWO ACTION BUTTONS: ENQUIRY FORM & WHATSAPP */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
              <a 
                href="#contact" 
                onClick={() => handleSelectPackage('Basic Package (Plan and Visualise)')}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-borderline bg-canvas hover:bg-gray-100 text-obsidian text-xs font-semibold transition hover:border-steel shadow-sm text-center"
              >
                <FileText className="w-3.5 h-3.5 text-steel" />
                <span>Get In Touch</span>
              </a>
              <a 
                href={getWhatsAppPackageUrl('basic')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-whatsapp hover:bg-whatsapp-dark text-white text-xs font-semibold transition shadow-sm text-center"
              >
                <WhatsAppIcon className="w-3.5 h-3.5 fill-current" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* 2. Standard Package (Middle) */}
          <div className="border border-borderline rounded-2xl bg-white p-6 sm:p-7 flex flex-col justify-between space-y-6 shadow-sm hover:border-steel/60 transition-colors">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-steel">PACKAGE 02</span>
                <div className="w-8 h-8 rounded-lg bg-steel-light text-steel flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
              </div>

              <div>
                <h3 className="text-2xl font-heading font-bold text-obsidian">Standard Package</h3>
                <p className="text-xs sm:text-sm text-[#44474E] font-medium mt-1">Design, drawings and cost estimate, ready for approval</p>
              </div>

              {/* Note */}
              <div className="p-2.5 rounded-lg bg-steel-light/70 border border-steel-border/50 text-[11px] font-mono text-steel">
                Everything in Basic, plus structural design and estimation.
              </div>

              <div className="space-y-4 pt-1 border-t border-borderline text-xs">
                
                {/* Structural Design */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-obsidian uppercase">Structural Design</span>
                    <span className="text-[10px] font-mono text-[#5C6470]">Safe, code-compliant</span>
                  </div>
                  <ul className="space-y-1.5 text-[#44474E]">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-steel shrink-0 mt-0.5" />
                      <span>Design and analysis of foundations, columns, beams and slabs</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-steel shrink-0 mt-0.5" />
                      <span>Structural drawings and calculation sheets</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-steel shrink-0 mt-0.5" />
                      <span>Structural stability certificate for approval</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-steel shrink-0 mt-0.5" />
                      <span>Support for approval queries and corrections</span>
                    </li>
                  </ul>
                </div>

                {/* Estimation (BOQ) */}
                <div className="space-y-1.5 pt-2 border-t border-borderline/60">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-obsidian uppercase">Estimation (BOQ)</span>
                    <span className="text-[10px] font-mono text-[#5C6470]">Know needs upfront</span>
                  </div>
                  <ul className="space-y-1.5 text-[#44474E]">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-steel shrink-0 mt-0.5" />
                      <span>Quantity estimation of construction materials</span>
                    </li>
                    <li className="text-[11px] text-[#74777F] italic pl-5.5">
                      (Excludes electrical and plumbing work)
                    </li>
                  </ul>
                </div>

              </div>
            </div>

            {/* TWO ACTION BUTTONS: ENQUIRY FORM & WHATSAPP */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
              <a 
                href="#contact" 
                onClick={() => handleSelectPackage('Standard Package (Design, Drawings & Estimate)')}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-borderline bg-canvas hover:bg-gray-100 text-obsidian text-xs font-semibold transition hover:border-steel shadow-sm text-center"
              >
                <FileText className="w-3.5 h-3.5 text-steel" />
                <span>Get In Touch</span>
              </a>
              <a 
                href={getWhatsAppPackageUrl('standard')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-whatsapp hover:bg-whatsapp-dark text-white text-xs font-semibold transition shadow-sm text-center"
              >
                <WhatsAppIcon className="w-3.5 h-3.5 fill-current" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* 3. Premium Package (Right — Featured & All-Inclusive) */}
          <div className="relative border-2 border-steel rounded-2xl bg-white p-6 sm:p-7 flex flex-col justify-between space-y-6 shadow-md hover:shadow-lg transition-all">
            
            {/* Pill Badge */}
            <div className="absolute -top-3.5 left-1/2 transform -translate-x-1/2">
              <span className="px-3.5 py-1 rounded-full bg-steel text-white font-mono text-[10px] font-bold tracking-wider uppercase shadow-sm">
                MOST COMPLETE
              </span>
            </div>

            <div className="space-y-4 pt-1">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-steel">PACKAGE // ALL-INCLUSIVE</span>
                <div className="w-8 h-8 rounded-lg bg-steel-light text-steel flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
              </div>

              <div>
                <h3 className="text-2xl font-heading font-bold text-obsidian">Premium Package</h3>
                <p className="text-xs sm:text-sm text-[#44474E] font-medium mt-1">Complete service from design to key handover</p>
              </div>

              {/* Note */}
              <div className="p-2.5 rounded-lg bg-steel-light/70 border border-steel-border/50 text-[11px] font-mono text-steel">
                Everything in Standard, plus turnkey construction.
              </div>

              <div className="space-y-4 pt-1 border-t border-borderline text-xs">
                
                {/* Standard Base Inclusions */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-obsidian uppercase">Included from Standard</span>
                  </div>
                  <ul className="space-y-1.5 text-[#44474E]">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-steel shrink-0 mt-0.5" />
                      <span>2D house plans &amp; 3D walkthrough video</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-steel shrink-0 mt-0.5" />
                      <span>Structural engineering &amp; stability certificate</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-steel shrink-0 mt-0.5" />
                      <span>Comprehensive BOQ material takeoff</span>
                    </li>
                  </ul>
                </div>

                {/* Turnkey Construction */}
                <div className="space-y-1.5 pt-2 border-t border-borderline/60">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-steel uppercase">Turnkey Construction</span>
                    <span className="text-[10px] font-mono text-[#5C6470]">Bhoomi Pooja to Handover</span>
                  </div>
                  <ul className="space-y-1.5 text-obsidian font-medium">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-steel shrink-0 mt-0.5" />
                      <span>Construction of the designed structure, managed end to end</span>
                    </li>
                  </ul>
                </div>

              </div>
            </div>

            {/* TWO ACTION BUTTONS: ENQUIRY FORM & WHATSAPP (PREMIUM) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
              <a 
                href="#contact" 
                onClick={() => handleSelectPackage('Premium Package (Turnkey Design to Key Handover)')}
                className="inline-flex items-center justify-center gap-1.5 py-3 px-3 rounded-lg bg-obsidian hover:bg-black text-white text-xs font-semibold uppercase tracking-wider transition shadow-sm text-center"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Get In Touch</span>
              </a>
              <a 
                href={getWhatsAppPackageUrl('premium')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 py-3 px-3 rounded-lg bg-whatsapp hover:bg-whatsapp-dark text-white text-xs font-bold uppercase tracking-wider transition shadow-md hover:shadow-lg text-center"
              >
                <WhatsAppIcon className="w-3.5 h-3.5 fill-current" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

        </div>

        {/* Particular Service Banner (Clean Card matching STEGI theme) */}
        <div className="border border-borderline rounded-2xl bg-white p-6 sm:p-8 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            
            <div className="lg:col-span-8 space-y-2">
              <div className="flex items-center gap-2 text-steel font-mono text-xs font-bold uppercase">
                <Wrench className="w-4 h-4" />
                <span>PARTICULAR SERVICE REQUIREMENT</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-heading font-bold text-obsidian tracking-tight">
                Need a particular service?
              </h3>
              <p className="text-xs sm:text-sm text-[#44474E] leading-relaxed max-w-2xl">
                You don’t have to take a full package. Select the service you need and describe your requirement — 2D house plan, 3D modelling, structural design, estimation (BOQ), or turnkey construction.
              </p>
            </div>

            {/* TWO ACTION BUTTONS FOR PARTICULAR SERVICE */}
            <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full sm:w-auto">
              <a 
                href="#contact" 
                onClick={() => handleSelectPackage('Other / Particular Service')}
                className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-borderline bg-white hover:bg-gray-50 text-obsidian text-xs font-semibold uppercase tracking-wider transition hover:border-steel shadow-sm text-center"
              >
                <FileText className="w-3.5 h-3.5 text-steel" />
                <span>Get In Touch</span>
              </a>
              <a 
                href={getWhatsAppPackageUrl('particular')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-whatsapp hover:bg-whatsapp-dark text-white text-xs font-semibold uppercase tracking-wider transition shadow-sm text-center"
              >
                <WhatsAppIcon className="w-3.5 h-3.5 fill-current" />
                <span>WhatsApp</span>
              </a>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};

export default Projects;
