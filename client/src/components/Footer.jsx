import React from 'react';
import { Instagram, ArrowUpRight } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="mt-auto border-t border-borderline bg-canvas pt-14 pb-12 text-sm text-[#44474E]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Brand Info */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg overflow-hidden border border-borderline bg-white flex items-center justify-center p-0.5 shadow-sm">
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
              <div className="flex flex-col">
                <span className="font-heading font-bold text-base tracking-wider text-obsidian leading-none">STEGI</span>
                <span className="font-mono text-[9px] tracking-widest text-[#5C6470] mt-1">DESIGNS &amp; CONSTRUCTION</span>
              </div>
            </div>
            <p className="text-xs text-[#5C6470] max-w-sm leading-relaxed">
              Modernist architectural and structural engineering practice delivering precise technical deliverables from preliminary lines to physical handover.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3 space-y-2">
            <div className="font-mono text-xs font-bold text-obsidian uppercase tracking-wider">OUR EXPERTISE</div>
            <ul className="space-y-1.5 text-xs">
              <li><a href="#what-we-do" className="hover:text-steel transition">What We Do</a></li>
              <li><a href="#how-we-work" className="hover:text-steel transition">How We Work</a></li>
              <li><a href="#packages" className="hover:text-steel transition">Service Packages</a></li>
              <li><a href="#careers" className="hover:text-steel transition">Careers at Stegi</a></li>
              <li><a href="#contact" className="hover:text-steel transition">Contact &amp; Enquiries</a></li>
            </ul>
          </div>

          {/* Direct Inquiries & Social */}
          <div className="md:col-span-4 space-y-3">
            <div className="font-mono text-xs font-bold text-obsidian uppercase tracking-wider">DIRECT CONNECT</div>
            <div className="space-y-2 text-xs">
              <div>
                <span className="text-[#74777F]">Phone: </span>
                <a href="tel:+919025136398" className="font-semibold text-obsidian hover:text-steel">+91 90251 36398</a>
              </div>
              <div>
                <span className="text-[#74777F]">Email: </span>
                <a href="mailto:stegi.designs@gmail.com" className="font-semibold text-obsidian hover:text-steel">stegi.designs@gmail.com</a>
              </div>
              
              {/* Instagram Profile Link */}
              <div className="pt-1">
                <a 
                  href="https://www.instagram.com/stegi_designs?srtk=OG14eDlyMjNhYm01" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-borderline bg-white hover:bg-gray-50 text-obsidian hover:text-steel text-xs font-medium transition shadow-sm"
                >
                  <Instagram className="w-4 h-4 text-rose-600" />
                  <span className="font-mono">stegi_designs</span>
                  <ArrowUpRight className="w-3 h-3 text-[#74777F]" />
                </a>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom bar (Chennai practice and ISO num removed) */}
        <div className="pt-8 border-t border-borderline flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#74777F] font-mono">
          <div>&copy; 2026 STEGI Designs &amp; Construction. All rights reserved.</div>
          <div className="flex items-center gap-4">
            <a href="#what-we-do" className="hover:text-steel">Capabilities</a>
            <span>&middot;</span>
            <a href="#packages" className="hover:text-steel">Packages</a>
            <span>&middot;</span>
            <a href="#contact" className="hover:text-steel">Contact</a>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
