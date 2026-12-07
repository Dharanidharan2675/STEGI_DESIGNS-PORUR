import React, { useState } from "react";
import { Phone, MessageSquare, Menu, X, ArrowUpRight } from "lucide-react";

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-canvas/95 backdrop-blur-md border-b border-borderline">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Brand Logo & Title */}
          <a href="#" className="flex items-center gap-3 group shrink-0">
            <div className="w-10 h-10 rounded-lg overflow-hidden border border-borderline bg-white flex items-center justify-center p-0.5 shadow-sm group-hover:border-steel transition-colors">
              <img
                src="/logo.png"
                alt="STEGI Logo"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.dataset.fallbackTried) {
                    target.dataset.fallbackTried = "1";
                    target.src = "logo.png";
                  }
                }}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-heading font-bold text-lg tracking-wider text-obsidian leading-none">
                STEGI
              </span>
              <span className="font-mono text-[10px] tracking-widest text-[#5C6470] mt-1">
                | DESIGNS &amp; BUILD
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-[#44474E]">
            <a href="#what-we-do" className="nav-link hover:text-obsidian py-1">
              What We Do
            </a>
            <a
              href="#how-we-work"
              className="nav-link hover:text-obsidian py-1"
            >
              How We Work
            </a>
            <a href="#packages" className="nav-link hover:text-obsidian py-1">
              Packages
            </a>
            <a href="#careers" className="nav-link hover:text-obsidian py-1">
              Careers
            </a>
            <a href="#contact" className="nav-link hover:text-obsidian py-1">
              Contact
            </a>
          </nav>

          {/* Quick Action CTAs (Desktop / Tablet) */}
          <div className="hidden sm:flex items-center gap-3 shrink-0">
            {/* Call Us Link */}
            <a
              href="tel:+919025136398"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-borderline bg-white hover:bg-gray-50 text-xs font-semibold text-obsidian transition-all shadow-sm hover:border-steel"
            >
              <Phone className="w-3.5 h-3.5 text-steel" />
              <span>Call Us</span>
            </a>

            {/* WhatsApp Link */}
            <a
              href="https://wa.me/919025136398?text=Hello%20STEGI%20Designs,%20I%20would%20like%20to%20enquire%20about%20a%20project."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-whatsapp hover:bg-whatsapp-dark text-white text-xs font-semibold transition-all shadow-sm"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>

            {/* Start Project Link */}
            <a
              href="#contact"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-obsidian hover:bg-black text-white text-xs font-semibold transition-all shadow-sm"
            >
              <span>Start Project</span>
            </a>
          </div>

          {/* Mobile Quick Phone, WhatsApp & Hamburger */}
          <div className="flex items-center gap-2 lg:hidden">
            <a
              href="tel:+919025136398"
              className="sm:hidden p-2 rounded-lg border border-borderline bg-white text-steel"
            >
              <Phone className="w-4 h-4" />
            </a>
            <a
              href="https://wa.me/919025136398?text=Hello%20STEGI%20Designs"
              target="_blank"
              rel="noopener noreferrer"
              className="sm:hidden p-2 rounded-lg bg-whatsapp text-white"
            >
              <MessageSquare className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="p-2.5 rounded-lg border border-borderline bg-white hover:bg-gray-50 text-obsidian focus:outline-none"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="fixed top-0 right-0 z-50 w-full max-w-xs h-full bg-canvas border-l border-borderline p-6 flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-borderline">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/logo.png"
                    alt="STEGI"
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (!target.dataset.fallbackTried) {
                        target.dataset.fallbackTried = "1";
                        target.src = "logo.png";
                      }
                    }}
                    className="w-8 h-8 rounded object-contain border border-borderline bg-white p-0.5"
                  />
                  <span className="font-heading font-bold text-base tracking-wider text-obsidian">
                    STEGI
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-9 h-9 rounded-lg border border-borderline flex items-center justify-center text-[#5C6470] hover:text-obsidian hover:bg-gray-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex flex-col gap-4 mt-8 text-base font-medium text-obsidian">
                <a
                  href="#what-we-do"
                  onClick={() => setMobileMenuOpen(false)}
                  className="hover:text-steel py-2 border-b border-borderline/50"
                >
                  What We Do
                </a>
                <a
                  href="#how-we-work"
                  onClick={() => setMobileMenuOpen(false)}
                  className="hover:text-steel py-2 border-b border-borderline/50"
                >
                  How We Work
                </a>

                <a
                  href="#packages"
                  onClick={() => setMobileMenuOpen(false)}
                  className="hover:text-steel py-2 border-b border-borderline/50"
                >
                  Packages
                </a>
                <a
                  href="#careers"
                  onClick={() => setMobileMenuOpen(false)}
                  className="hover:text-steel py-2 border-b border-borderline/50"
                >
                  Careers
                </a>
                <a
                  href="#contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="hover:text-steel py-2 border-b border-borderline/50"
                >
                  Contact
                </a>
              </nav>
            </div>

            <div className="space-y-3 pt-6 border-t border-borderline">
              <a
                href="tel:+919025136398"
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg border border-borderline bg-white text-xs font-semibold text-obsidian shadow-sm"
              >
                <Phone className="w-3.5 h-3.5 text-steel" />
                <span>Call: +91 90251 36398</span>
              </a>
              <a
                href="https://wa.me/919025136398?text=Hello%20STEGI%20Designs"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-whatsapp text-white text-xs font-semibold shadow-sm"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Chat on WhatsApp</span>
              </a>
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-obsidian text-white text-xs font-semibold shadow-sm"
              >
                <span>Start Project Intake</span>
              </a>
            </div>
          </aside>
        </>
      )}
    </>
  );
};

export default Navbar;
