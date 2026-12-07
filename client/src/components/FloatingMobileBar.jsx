import React from 'react';
import { Phone, MessageSquare, Send } from 'lucide-react';

const FloatingMobileBar = () => {
  return (
    <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-borderline p-2.5 flex items-center justify-around gap-2 shadow-lg">
      <a 
        href="tel:+919025136398" 
        className="flex-1 py-2 rounded-lg border border-borderline bg-canvas text-obsidian text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm"
      >
        <Phone className="w-3.5 h-3.5 text-steel" />
        <span>Call</span>
      </a>
      <a 
        href="https://wa.me/919025136398?text=Hello%20STEGI%20Designs" 
        target="_blank" 
        rel="noopener noreferrer" 
        className="flex-1 py-2 rounded-lg bg-whatsapp text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm"
      >
        <MessageSquare className="w-3.5 h-3.5" />
        <span>WhatsApp</span>
      </a>
      <a 
        href="#contact" 
        className="py-2 px-3 rounded-lg bg-obsidian text-white text-xs font-semibold flex items-center justify-center gap-1 shadow-sm"
      >
        <Send className="w-3 h-3" />
        <span>Enquire</span>
      </a>
    </div>
  );
};

export default FloatingMobileBar;
