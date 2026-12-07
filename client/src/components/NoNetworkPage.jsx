import React, { useState, useEffect } from 'react';
import { WifiOff, RotateCw, Phone, MessageSquare } from 'lucide-react';

const NoNetworkPage = () => {
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleRetry = async () => {
    setIsChecking(true);
    try {
      await fetch('/api/health', { method: 'HEAD', cache: 'no-store' });
      setIsOnline(true);
    } catch (e) {
      setTimeout(() => setIsChecking(false), 500);
      return;
    }
    setIsChecking(false);
  };

  if (isOnline) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#FBF9F5] flex items-center justify-center p-4 sm:p-6 font-sans overflow-y-auto">
      <div className="w-full max-w-sm bg-white border border-[#E0E2EC] rounded-2xl p-6 sm:p-8 text-center shadow-lg space-y-5 sm:space-y-6 my-auto">
        
        {/* Simple Clean Icon */}
        <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
          <WifiOff className="w-7 h-7 sm:w-8 sm:h-8" />
        </div>

        {/* Title & Description */}
        <div className="space-y-1.5 sm:space-y-2">
          <h2 className="text-lg sm:text-xl font-heading font-bold text-[#191C1E]">
            No Internet Connection
          </h2>
          <p className="text-xs sm:text-sm text-[#5C6470] leading-relaxed">
            Please check your network connection and try again.
          </p>
        </div>

        {/* Single Primary Action Button */}
        <div>
          <button
            onClick={handleRetry}
            disabled={isChecking}
            className="w-full min-h-[44px] py-3 px-5 rounded-xl bg-[#191C1E] hover:bg-black active:scale-[0.99] text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition disabled:opacity-50 shadow-sm"
          >
            <RotateCw className={`w-4 h-4 ${isChecking ? 'animate-spin' : ''}`} />
            <span>{isChecking ? 'Checking...' : 'Try Again'}</span>
          </button>
        </div>

        {/* Minimal Direct Contact Options for Mobile, Tablet & Desktop */}
        <div className="pt-3 sm:pt-4 border-t border-[#E0E2EC] flex items-center justify-center gap-5 sm:gap-6 text-xs text-[#5C6470]">
          <a href="tel:+919025136398" className="flex items-center gap-1.5 hover:text-[#2B5F8C] transition font-medium py-1">
            <Phone className="w-3.5 h-3.5 text-[#2B5F8C]" />
            <span>Call</span>
          </a>
          <span className="text-gray-300">&middot;</span>
          <a 
            href="https://wa.me/919025136398?text=Hello%20STEGI%20Designs" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="flex items-center gap-1.5 hover:text-emerald-700 transition font-medium py-1"
          >
            <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
            <span>WhatsApp</span>
          </a>
        </div>

      </div>
    </div>
  );
};

export default NoNetworkPage;
