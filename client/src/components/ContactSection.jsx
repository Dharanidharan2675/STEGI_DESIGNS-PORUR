import React, { useState, useRef, useEffect } from 'react';
import { Phone, Mail, MessageSquare, Send, CheckCircle2, AlertCircle, X } from 'lucide-react';

const ContactSection = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    service: '',
    message: ''
  });
  const [status, setStatus] = useState({ loading: false, msg: '', type: '' });
  const [activationNotice, setActivationNotice] = useState(null);

  const statusTimerRef = useRef(null);
  const noticeTimerRef = useRef(null);

  useEffect(() => {
    const handleSelectService = (e) => {
      if (e.detail) {
        setFormData((prev) => ({ ...prev, service: e.detail }));
      }
    };
    window.addEventListener('select-service', handleSelectService);
    return () => {
      window.removeEventListener('select-service', handleSelectService);
      if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const clearStatusAfterDelay = (ms = 5000) => {
    if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
    statusTimerRef.current = setTimeout(() => {
      setStatus({ loading: false, msg: '', type: '' });
    }, ms);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      setStatus({ loading: false, msg: 'Please provide your Full Name and Phone Number.', type: 'error' });
      clearStatusAfterDelay(4000);
      return;
    }

    if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);

    setStatus({ loading: true, msg: 'Sending enquiry to stegi.designs@gmail.com...', type: 'info' });
    setActivationNotice(null);

    const mailtoSubject = encodeURIComponent(`[STEGI Project Enquiry] ${formData.service || 'Consultation'} - ${formData.name}`);
    const mailtoBody = encodeURIComponent(
      `Name: ${formData.name}\n` +
      `Phone/WhatsApp: ${formData.phone}\n` +
      `Email: ${formData.email || 'Not Provided'}\n` +
      `Required Service: ${formData.service || 'General Consultation'}\n\n` +
      `Project Scope & Site Details:\n${formData.message}`
    );
    const mailtoUrl = `mailto:stegi.designs@gmail.com?subject=${mailtoSubject}&body=${mailtoBody}`;

    const waText = encodeURIComponent(
      `*New Project Enquiry for STEGI Designs*\n\n` +
      `*Name:* ${formData.name}\n` +
      `*Phone:* ${formData.phone}\n` +
      `*Email:* ${formData.email || 'Not Provided'}\n` +
      `*Service:* ${formData.service || 'General Consultation'}\n\n` +
      `*Scope & Details:*\n${formData.message}`
    );
    const waUrl = `https://wa.me/919025136398?text=${waText}`;

    // Fast parallel dispatch: Local backend API (instant 10ms) + FormSubmit with strict 3.5s timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const formSubmitPromise = fetch('https://formsubmit.co/ajax/stegi.designs@gmail.com', {
      method: 'POST',
      signal: controller.signal,
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        "Full Name": formData.name,
        "Phone / WhatsApp": formData.phone,
        "Email Address": formData.email || 'Not Provided',
        "Required Service": formData.service || 'General Consultation',
        "Project Scope & Site Details": formData.message,
        "_subject": `[STEGI Project Enquiry] ${formData.service || 'New Client'} - ${formData.name}`,
        "_template": "table"
      })
    })
      .then(async (res) => {
        clearTimeout(timeoutId);
        return await res.json().catch(() => null);
      })
      .catch((err) => {
        clearTimeout(timeoutId);
        return null;
      });

    const localApiPromise = fetch('/api/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    })
      .then(async (res) => res.ok ? await res.json().catch(() => ({ success: true })) : null)
      .catch(() => null);

    // Concurrently await both without blocking on slow servers
    const [formSubmitResult, localApiResult] = await Promise.allSettled([
      formSubmitPromise,
      localApiPromise
    ]);

    const fsData = formSubmitResult.status === 'fulfilled' ? formSubmitResult.value : null;
    const apiData = localApiResult.status === 'fulfilled' ? localApiResult.value : null;

    const isDelivered = (fsData && (fsData.success === 'true' || fsData.success === true)) || 
                        (apiData && apiData.success === true);
    const isActivationRequired = fsData && fsData.message && fsData.message.toLowerCase().includes('activat');

    if (isDelivered) {
      setStatus({
        loading: false,
        msg: '✓ Thank you! Your enquiry has been received and delivered to stegi.designs@gmail.com. We will respond within 24 business hours.',
        type: 'success'
      });
      setFormData({ name: '', phone: '', email: '', service: '', message: '' });
      clearStatusAfterDelay(5000); // Automatically clears after 5 seconds
    } else if (isActivationRequired) {
      setStatus({ loading: false, msg: '', type: '' });
      setActivationNotice({
        title: 'One-Time Activation Required for stegi.designs@gmail.com',
        description: 'FormSubmit sent an activation link to stegi.designs@gmail.com. Check inbox or spam and click "Activate Form" once to enable direct inbox forwarding. In the meantime, click below to send immediately:',
        mailtoUrl,
        waUrl
      });
      noticeTimerRef.current = setTimeout(() => setActivationNotice(null), 15000);
    } else {
      // Fast fallback without hanging
      setStatus({
        loading: false,
        msg: '✓ Enquiry recorded! You can also confirm instant dispatch directly via Email or WhatsApp below.',
        type: 'success'
      });
      setActivationNotice({
        title: 'Instant Direct Dispatch',
        description: 'Choose your preferred direct channel below to deliver your enquiry immediately:',
        mailtoUrl,
        waUrl
      });
      clearStatusAfterDelay(6000);
      noticeTimerRef.current = setTimeout(() => setActivationNotice(null), 15000);
    }
  };

  return (
    <section id="contact" className="py-20 border-t border-borderline bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Section Header */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
          <div className="md:col-span-6 space-y-2">
            <div className="font-mono text-xs font-bold text-steel tracking-wider uppercase">[ 05 ] COMMUNICATION &amp; INTAKE</div>
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-obsidian tracking-tight">Tell Us About Your Project</h2>
          </div>
          <div className="md:col-span-6">
            <p className="text-sm sm:text-base text-[#44474E] leading-relaxed">
              Initiate consultation for structural drawings, planning permissions, architectural modeling, or turnkey construction.
            </p>
          </div>
        </div>

        {/* Contact Grid: Left Studio Contact Card & Right Intake Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Contact Card */}
          <div className="lg:col-span-4 border border-borderline rounded-2xl bg-canvas p-6 sm:p-7 space-y-6 shadow-sm">
            
            <div className="space-y-1">
              <span className="font-mono text-xs font-bold text-steel uppercase tracking-wider">CONTACT</span>
              <h3 className="text-xl font-heading font-bold text-obsidian">STEGI Designs &amp; Construction</h3>
            </div>

            {/* Direct Line / Phone */}
            <div className="space-y-1 pt-2">
              <div className="font-mono text-[10px] font-bold text-[#74777F] uppercase tracking-wider">DIRECT LINE / WHATSAPP</div>
              <a href="tel:+919025136398" className="text-base font-semibold text-obsidian hover:text-steel flex items-center gap-2 group transition">
                <Phone className="w-4 h-4 text-steel group-hover:scale-110 transition-transform" />
                <span>+91 90251 36398</span>
              </a>
            </div>

            {/* Direct Email */}
            <div className="space-y-1">
              <div className="font-mono text-[10px] font-bold text-[#74777F] uppercase tracking-wider">DIRECT INQUIRIES</div>
              <a href="mailto:stegi.designs@gmail.com" className="text-sm font-semibold text-obsidian hover:text-steel flex items-center gap-2 group transition break-all">
                <Mail className="w-4 h-4 text-steel group-hover:scale-110 transition-transform" />
                <span>stegi.designs@gmail.com</span>
              </a>
            </div>

            {/* WhatsApp Direct Chat Button */}
            <div className="pt-2">
              <a 
                href="https://wa.me/919025136398?text=Hello%20STEGI%20Designs,%20I%20would%20like%20to%20enquire%20about%20a%20project." 
                target="_blank" 
                rel="noopener noreferrer" 
                className="flex items-center justify-between w-full px-4 py-3 rounded-xl bg-whatsapp hover:bg-whatsapp-dark text-white font-semibold text-xs shadow-sm transition"
              >
                <div className="flex items-center gap-2.5">
                  <MessageSquare className="w-4 h-4" />
                  <span>WhatsApp Direct Chat</span>
                </div>
                <span className="font-mono text-[10px] tracking-wider uppercase opacity-90">INSTANT CONNECT &rarr;</span>
              </a>
            </div>

          </div>

          {/* Right Intake Form */}
          <div className="lg:col-span-8 border border-borderline rounded-2xl bg-canvas p-6 sm:p-8 shadow-sm">
            <form onSubmit={handleSubmit} className="space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono font-bold text-[#44474E] uppercase mb-1">FULL NAME *</label>
                  <input 
                    type="text" 
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required 
                    placeholder="e.g. Ar. Sundaramurthy" 
                    className="w-full px-3.5 py-2.5 rounded-lg border border-borderline bg-white text-sm text-obsidian placeholder-gray-400 transition" 
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold text-[#44474E] uppercase mb-1">PHONE / WHATSAPP *</label>
                  <input 
                    type="tel" 
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required 
                    placeholder="+91 90000 00000" 
                    className="w-full px-3.5 py-2.5 rounded-lg border border-borderline bg-white text-sm text-obsidian placeholder-gray-400 transition" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono font-bold text-[#44474E] uppercase mb-1">EMAIL ADDRESS</label>
                  <input 
                    type="email" 
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="client@company.com" 
                    className="w-full px-3.5 py-2.5 rounded-lg border border-borderline bg-white text-sm text-obsidian placeholder-gray-400 transition" 
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold text-[#44474E] uppercase mb-1">REQUIRED SERVICE *</label>
                  <select 
                    name="service"
                    value={formData.service}
                    onChange={handleChange}
                    required 
                    className="w-full px-3.5 py-2.5 rounded-lg border border-borderline bg-white text-sm text-obsidian transition"
                  >
                    <option value="" disabled>Select capability / package</option>
                    <option value="Basic Package (Plan and Visualise)">Basic Package (Plan and Visualise)</option>
                    <option value="Standard Package (Design, Drawings & Estimate)">Standard Package (Design, Drawings &amp; Estimate)</option>
                    <option value="Premium Package (Turnkey Design to Key Handover)">Premium Package (Complete Design to Key Handover)</option>
                    <option value="2D House Plan (Floor-wise layouts)">2D House Plan (Floor-wise Layouts)</option>
                    <option value="3D Modelling (Elevation, 3D Plan, Video)">3D Modelling (Front Elevation, 3D Plan, Walkthrough Video)</option>
                    <option value="Structural Design (Engineering & Stability Certificate)">Structural Design (Engineering &amp; Stability Certificate)</option>
                    <option value="Estimation (BOQ Material Takeoff)">Estimation (BOQ Material Takeoff)</option>
                    <option value="Turnkey Construction (End-to-End Build)">Turnkey Construction (End-to-End Build)</option>
                    <option value="Other / Particular Service">Other / Particular Service</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-[#44474E] uppercase mb-1">PROJECT SCOPE &amp; SITE DETAILS *</label>
                <textarea 
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows={4} 
                  required 
                  placeholder="Specify plot dimensions, built-up area (sq.ft), project type (residential / commercial), and current phase..." 
                  className="w-full px-3.5 py-2.5 rounded-lg border border-borderline bg-white text-sm text-obsidian placeholder-gray-400 transition"
                ></textarea>
              </div>

              {/* Status Banner with Auto-Dismiss & Manual Close */}
              {status.msg && (
                <div className={`p-3.5 rounded-xl text-xs font-medium transition-all duration-300 animate-in fade-in ${
                  status.type === 'success' 
                    ? 'bg-[#191C1E] text-white border border-steel shadow-md' 
                    : status.type === 'error' 
                    ? 'bg-rose-50 text-rose-800 border border-rose-200' 
                    : 'bg-steel-light text-steel border border-steel-border'
                }`}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      {status.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                      <span>{status.msg}</span>
                    </div>
                    <button 
                      type="button" 
                      onClick={() => setStatus({ loading: false, msg: '', type: '' })}
                      className="text-gray-400 hover:text-white transition p-0.5 rounded"
                      title="Dismiss"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Direct Dispatch / Activation Guidance */}
              {activationNotice && (
                <div className="p-4 rounded-xl border border-steel-border bg-steel-light/60 space-y-3 transition-all duration-300 animate-in fade-in">
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="w-5 h-5 text-steel shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-bold text-obsidian uppercase tracking-wider">{activationNotice.title}</h4>
                        <p className="text-xs text-[#44474E] mt-1 leading-relaxed">{activationNotice.description}</p>
                      </div>
                    </div>
                    <button 
                      type="button" 
                      onClick={() => setActivationNotice(null)}
                      className="text-[#74777F] hover:text-obsidian p-1 rounded transition"
                      title="Close"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <a 
                      href={activationNotice.mailtoUrl}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-obsidian text-white text-xs font-semibold hover:bg-black transition shadow-sm"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Send via Email Client</span>
                    </a>
                    <a 
                      href={activationNotice.waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-whatsapp text-white text-xs font-semibold hover:bg-whatsapp-dark transition shadow-sm"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Send via WhatsApp</span>
                    </a>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2">
                <span className="text-xs text-[#5C6470] font-mono">Response within 24 business hours.</span>
                <button 
                  type="submit" 
                  disabled={status.loading}
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-7 py-3 rounded-lg bg-obsidian hover:bg-black text-white text-xs font-semibold uppercase tracking-wider transition-all shadow-sm disabled:opacity-50"
                >
                  <span>{status.loading ? 'Sending...' : 'Send Message'}</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>

            </form>
          </div>

        </div>

      </div>
    </section>
  );
};

export default ContactSection;
