import React from 'react';
import { useSite } from '../context/SiteContext';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function Toast() {
  const { toast } = useSite();

  if (!toast) return null;

  return (
    <div className="fixed top-6 right-6 z-50 max-w-sm w-full bg-slate-900 border border-amber-500/60 text-white p-4 rounded-2xl shadow-2xl transition-all duration-300">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
          {toast.type === 'error' ? <AlertCircle className="w-4 h-4 text-rose-400" /> : <CheckCircle2 className="w-4 h-4 text-amber-400" />}
        </div>
        <div>
          <h4 className="text-sm font-bold text-white">{toast.title}</h4>
          <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{toast.message}</p>
        </div>
      </div>
    </div>
  );
}
