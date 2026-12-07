import React, { useState, useEffect } from 'react';
import { useSite } from '../context/SiteContext';
import { X, Sliders, Inbox, Briefcase, RefreshCw, Trash2, Mail, Phone } from 'lucide-react';

export default function AdminDashboard() {
  const { 
    settings, 
    updateSettings, 
    isAdminOpen, 
    setIsAdminOpen, 
    enquiries, 
    careers, 
    fetchAdminData 
  } = useSite();

  const [activeTab, setActiveTab] = useState('enquiries');
  const [formSettings, setFormSettings] = useState({ ...settings });

  useEffect(() => {
    if (isAdminOpen) {
      fetchAdminData();
      setFormSettings({ ...settings });
    }
  }, [isAdminOpen]);

  if (!isAdminOpen) return null;

  const handleSettingsSubmit = (e) => {
    e.preventDefault();
    updateSettings(formSettings);
    setIsAdminOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-white">STEGI MERN Control Portal</h3>
              <p className="text-xs text-slate-400">Manage submissions, emails, and live studio contact details</p>
            </div>
          </div>
          <button 
            onClick={() => setIsAdminOpen(false)} 
            className="w-9 h-9 rounded-lg bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Buttons */}
        <div className="flex border-b border-slate-800 px-6 bg-slate-950/50">
          <button
            onClick={() => setActiveTab('enquiries')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 ${
              activeTab === 'enquiries'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Inbox className="w-4 h-4" />
            <span>Enquiries ({enquiries.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('careers')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 ${
              activeTab === 'careers'
                ? 'border-sky-400 text-sky-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Job Applications ({careers.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 ${
              activeTab === 'settings'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Contact &amp; Email Settings</span>
          </button>

          <button
            onClick={fetchAdminData}
            title="Refresh Data"
            className="ml-auto py-3 px-3 text-slate-400 hover:text-amber-400 text-xs flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto flex-grow space-y-4">
          
          {/* TAB 1: ENQUIRIES */}
          {activeTab === 'enquiries' && (
            <div className="space-y-3">
              {enquiries.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-xs">
                  No enquiries received yet. Submissions from the Enquiry Form will appear here.
                </div>
              ) : (
                enquiries.map((enq, idx) => (
                  <div key={enq._id || idx} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{enq.name}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          {enq.service}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500">
                        {new Date(enq.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-amber-500" />
                        <a href={`tel:${enq.phone}`} className="hover:underline">{enq.phone}</a>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-sky-400" />
                        <a href={`mailto:${enq.email}`} className="hover:underline">{enq.email}</a>
                      </div>
                      <div>Plot: {enq.plotSize} | Budget: {enq.budget}</div>
                    </div>

                    {enq.message && (
                      <p className="text-xs text-slate-400 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
                        {enq.message}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 2: CAREERS */}
          {activeTab === 'careers' && (
            <div className="space-y-3">
              {careers.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-xs">
                  No applications received yet. Submissions from the Career Form will appear here.
                </div>
              ) : (
                careers.map((car, idx) => (
                  <div key={car._id || idx} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{car.name}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-sky-400/10 text-sky-400 border border-sky-400/20">
                          {car.position}
                        </span>
                        <span className="text-[10px] text-slate-400">({car.experience})</span>
                      </div>
                      <span className="text-[10px] text-slate-500">
                        {new Date(car.appliedAt).toLocaleString()}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-amber-500" />
                        <a href={`tel:${car.phone}`} className="hover:underline">{car.phone}</a>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-sky-400" />
                        <a href={`mailto:${car.email}`} className="hover:underline">{car.email}</a>
                      </div>
                    </div>

                    {car.portfolio && (
                      <div className="text-xs">
                        <span className="text-slate-400">Portfolio: </span>
                        <a href={car.portfolio} target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:underline">
                          {car.portfolio}
                        </a>
                      </div>
                    )}

                    {car.notes && (
                      <p className="text-xs text-slate-400 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
                        {car.notes}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 3: SETTINGS */}
          {activeTab === 'settings' && (
            <form onSubmit={handleSettingsSubmit} className="space-y-4 max-w-xl">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Company Name</label>
                <input 
                  type="text" 
                  value={formSettings.companyName}
                  onChange={(e) => setFormSettings({ ...formSettings, companyName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number (For Dialers &amp; Buttons)</label>
                <input 
                  type="text" 
                  value={formSettings.phone}
                  onChange={(e) => setFormSettings({ ...formSettings, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">WhatsApp Number (e.g. 919876543210)</label>
                <input 
                  type="text" 
                  value={formSettings.whatsapp}
                  onChange={(e) => setFormSettings({ ...formSettings, whatsapp: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Target Email (Receives Form Submissions)</label>
                <input 
                  type="email" 
                  value={formSettings.email}
                  onChange={(e) => setFormSettings({ ...formSettings, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Instagram URL</label>
                <input 
                  type="url" 
                  value={formSettings.instagram}
                  onChange={(e) => setFormSettings({ ...formSettings, instagram: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Instagram Handle</label>
                <input 
                  type="text" 
                  value={formSettings.instagramHandle}
                  onChange={(e) => setFormSettings({ ...formSettings, instagramHandle: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
                />
              </div>

              <button 
                type="submit" 
                className="py-2.5 px-6 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition-colors"
              >
                Save Settings
              </button>
            </form>
          )}

        </div>

      </div>
    </div>
  );
}
