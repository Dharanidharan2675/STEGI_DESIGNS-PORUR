import React, { useState, useEffect } from 'react';
import { useSite } from '../context/SiteContext';
import { Send, Lock } from 'lucide-react';

export default function EnquiryForm() {
  const { settings, selectedService, submitEnquiry, loading } = useSite();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    service: '',
    plotSize: '',
    budget: 'Prefer to discuss',
    message: ''
  });

  useEffect(() => {
    if (selectedService) {
      setFormData(prev => ({ ...prev, service: selectedService }));
    }
  }, [selectedService]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await submitEnquiry(formData);
    if (result.success) {
      setFormData({
        name: '',
        phone: '',
        email: '',
        service: '',
        plotSize: '',
        budget: 'Prefer to discuss',
        message: ''
      });
    }
  };

  return (
    <div id="enquiry" className="bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-xl scroll-mt-28">
      <div className="mb-6 space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-semibold uppercase tracking-wider">
          <Send className="w-3.5 h-3.5" /> Quick Consultation
        </div>
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">Project Enquiry Form</h2>
        <p className="text-slate-400 text-xs sm:text-sm font-light">
          Fill in your project specifications. Submitted details are stored in the database and automatically sent to our official email inbox.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5" htmlFor="name">Full Name *</label>
            <input 
              type="text" 
              id="name" 
              required 
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Rajesh Kumar" 
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5" htmlFor="phone">Phone / Mobile Number *</label>
            <input 
              type="tel" 
              id="phone" 
              required 
              value={formData.phone}
              onChange={handleChange}
              placeholder="e.g. +91 98765 43210" 
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5" htmlFor="email">Email Address *</label>
            <input 
              type="email" 
              id="email" 
              required 
              value={formData.email}
              onChange={handleChange}
              placeholder="rajesh@example.com" 
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5" htmlFor="service">Service Required *</label>
            <select 
              id="service" 
              required 
              value={formData.service}
              onChange={handleChange}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
            >
              <option value="" disabled>Select a Service</option>
              <option value="2D Floor Planning">2D Floor Planning</option>
              <option value="3D Elevation Design">3D Elevation Design</option>
              <option value="Structural Engineering">Structural Engineering</option>
              <option value="Plan Approval">Plan Approval &amp; DTCP Liaison</option>
              <option value="Estimation & Costing">Estimation &amp; BOQ Costing</option>
              <option value="Turnkey Construction">Turnkey Construction</option>
              <option value="Full Architecture & Build Package">Full Architecture &amp; Build Package</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5" htmlFor="plotSize">Plot Area / Built-up Size</label>
            <input 
              type="text" 
              id="plotSize" 
              value={formData.plotSize}
              onChange={handleChange}
              placeholder="e.g. 30x40 / 2,400 sq.ft" 
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5" htmlFor="budget">Approximate Budget (Optional)</label>
            <select 
              id="budget" 
              value={formData.budget}
              onChange={handleChange}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
            >
              <option value="Prefer to discuss">Prefer to discuss</option>
              <option value="Under ₹15 Lakhs">Under ₹15 Lakhs</option>
              <option value="₹15 - ₹35 Lakhs">₹15 - ₹35 Lakhs</option>
              <option value="₹35 - ₹75 Lakhs">₹35 - ₹75 Lakhs</option>
              <option value="₹75 Lakhs - ₹1.5 Cr">₹75 Lakhs - ₹1.5 Cr</option>
              <option value="Above ₹1.5 Cr">Above ₹1.5 Cr</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5" htmlFor="message">Project Description &amp; Requirements</label>
          <textarea 
            id="message" 
            rows="3" 
            value={formData.message}
            onChange={handleChange}
            placeholder="Tell us about the floors, number of bedrooms, elevation style preference (Modern, Classical, Minimalist), or timeline..." 
            className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
          ></textarea>
        </div>

        {/* Data Recipient Notice */}
        <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
          <span className="flex items-center gap-1">
            <Lock className="w-3 h-3 text-emerald-400" /> 
            <span>Data sent to: <strong className="text-slate-200">{settings.email}</strong></span>
          </span>
          <span className="text-amber-400 font-medium">Fast 24hr response</span>
        </div>

        <button 
          type="submit" 
          disabled={loading}
          className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-extrabold text-sm hover:from-amber-400 hover:to-amber-500 shadow-md hover:shadow-amber-500/20 hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          <Send className="w-4 h-4" />
          <span>{loading ? 'Submitting & Dispatching...' : 'Submit Project Enquiry'}</span>
        </button>
      </form>
    </div>
  );
}
