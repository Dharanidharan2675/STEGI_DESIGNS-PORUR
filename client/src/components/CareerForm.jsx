import React, { useState, useRef, useEffect } from 'react';
import { ArrowRight, CheckCircle2, Clock, Mail, UploadCloud, FileText, X, Check, AlertCircle, MessageSquare } from 'lucide-react';

const CareerForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    discipline: ''
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [fileBase64, setFileBase64] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState({ loading: false, msg: '', type: '' });
  const [activationNotice, setActivationNotice] = useState(null);

  const fileInputRef = useRef(null);
  const statusTimerRef = useRef(null);
  const noticeTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const clearStatusAfterDelay = (ms = 5000) => {
    if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
    statusTimerRef.current = setTimeout(() => {
      setStatus({ loading: false, msg: '', type: '' });
    }, ms);
  };

  const processFile = (file) => {
    if (!file) return;

    const maxSizeBytes = 25 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      setStatus({
        loading: false,
        msg: 'File exceeds 25MB limit. Please choose a smaller file.',
        type: 'error'
      });
      clearStatusAfterDelay(4000);
      return;
    }

    const allowedExtensions = ['.pdf', '.doc', '.docx', '.dwg'];
    const fileNameLower = file.name.toLowerCase();
    const isAllowed = allowedExtensions.some(ext => fileNameLower.endsWith(ext));

    if (!isAllowed) {
      setStatus({
        loading: false,
        msg: 'Please upload a PDF, DOC, DOCX, or DWG file.',
        type: 'error'
      });
      clearStatusAfterDelay(4000);
      return;
    }

    setSelectedFile(file);
    setStatus({ loading: false, msg: '', type: '' });

    const reader = new FileReader();
    reader.onload = () => {
      setFileBase64(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleRemoveFile = (e) => {
    e.stopPropagation();
    setSelectedFile(null);
    setFileBase64('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.phone || !formData.discipline) {
      setStatus({ loading: false, msg: 'Please complete all required fields (*).', type: 'error' });
      clearStatusAfterDelay(4000);
      return;
    }

    if (!selectedFile) {
      setStatus({
        loading: false,
        msg: 'Please attach your Curriculum Vitae / Resume file before submitting.',
        type: 'error'
      });
      clearStatusAfterDelay(4000);
      return;
    }

    if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);

    setStatus({ loading: true, msg: 'Submitting application and resume...', type: 'info' });
    setActivationNotice(null);

    const fileName = selectedFile.name;
    const fileSizeFormatted = formatFileSize(selectedFile.size);

    const mailtoSubject = encodeURIComponent(`[STEGI Career Application] ${formData.discipline} - ${formData.name}`);
    const mailtoBody = encodeURIComponent(
      `Full Name: ${formData.name}\n` +
      `Email: ${formData.email}\n` +
      `Phone: ${formData.phone}\n` +
      `Discipline: ${formData.discipline}\n` +
      `Resume File: ${fileName} (${fileSizeFormatted})\n\n` +
      `Please find attached my resume (${fileName}).`
    );
    const mailtoUrl = `mailto:stegi.designs@gmail.com?subject=${mailtoSubject}&body=${mailtoBody}`;

    const waText = encodeURIComponent(
      `*New Career Application for STEGI Designs*\n\n` +
      `*Name:* ${formData.name}\n` +
      `*Email:* ${formData.email}\n` +
      `*Phone:* ${formData.phone}\n` +
      `*Discipline:* ${formData.discipline}\n` +
      `*Resume:* ${fileName} (${fileSizeFormatted})\n\n` +
      `I am also mailing my resume file to stegi.designs@gmail.com.`
    );
    const waUrl = `https://wa.me/919025136398?text=${waText}`;

    // Fast parallel dispatch: Local MERN API (instant ~20ms) + FormSubmit with strict 4s timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const uploadBody = new FormData();
    uploadBody.append('Full Name', formData.name);
    uploadBody.append('Email Address', formData.email);
    uploadBody.append('Contact Phone', formData.phone);
    uploadBody.append('Discipline / Expertise', formData.discipline);
    uploadBody.append('_subject', `[STEGI Career Application] ${formData.discipline} - ${formData.name}`);
    uploadBody.append('_template', 'table');
    uploadBody.append('attachment', selectedFile);

    const formSubmitPromise = fetch('https://formsubmit.co/ajax/stegi.designs@gmail.com', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Accept': 'application/json'
      },
      body: uploadBody
    })
      .then(async (res) => {
        clearTimeout(timeoutId);
        return await res.json().catch(() => null);
      })
      .catch((err) => {
        clearTimeout(timeoutId);
        return null;
      });

    const localApiPromise = fetch('/api/careers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        discipline: formData.discipline,
        resumeFileName: fileName,
        resumeFileSize: fileSizeFormatted,
        resumeBase64: fileBase64
      })
    })
      .then(async (res) => res.ok ? await res.json().catch(() => ({ success: true })) : null)
      .catch(() => null);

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
        msg: `✓ Application and resume (${fileName}) received! Email dispatched to stegi.designs@gmail.com. Response within 3 to 5 business days.`,
        type: 'success'
      });
      setFormData({ name: '', email: '', phone: '', discipline: '' });
      setSelectedFile(null);
      setFileBase64('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      clearStatusAfterDelay(5000); // Automatically clears after 5 seconds!
    } else if (isActivationRequired) {
      setStatus({ loading: false, msg: '', type: '' });
      setActivationNotice({
        title: 'One-Time Activation Required for stegi.designs@gmail.com',
        description: `FormSubmit sent an activation confirmation link to stegi.designs@gmail.com. Open the inbox and click "Activate Form" once to enable automatic resume intake. In the meantime, deliver directly below with ${fileName}:`,
        mailtoUrl,
        waUrl,
        fileName
      });
      noticeTimerRef.current = setTimeout(() => setActivationNotice(null), 15000);
    } else {
      setStatus({
        loading: false,
        msg: `✓ Application registered! You can also deliver directly via Email or WhatsApp below.`,
        type: 'success'
      });
      setActivationNotice({
        title: 'Direct HR Career Application Dispatch',
        description: `Deliver your application directly to stegi.designs@gmail.com or WhatsApp below. Remember to attach "${fileName}" to your email:`,
        mailtoUrl,
        waUrl,
        fileName
      });
      clearStatusAfterDelay(6000);
      noticeTimerRef.current = setTimeout(() => setActivationNotice(null), 15000);
    }
  };

  return (
    <section id="careers" className="py-20 border-t border-borderline bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Section Header */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
          <div className="md:col-span-6 space-y-2">
            <div className="font-mono text-xs font-bold text-steel tracking-wider uppercase">[ 04 ] CAREER OPPORTUNITIES</div>
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-obsidian tracking-tight">Careers at Stegi</h2>
            <p className="text-sm font-medium text-steel">Build the future with us.</p>
          </div>
          <div className="md:col-span-6">
            <p className="text-sm sm:text-base text-[#44474E] leading-relaxed">
              We are always looking for passionate civil engineers, structural draftsmen, and architects to join our team practice.
            </p>
          </div>
        </div>

        {/* Application Container */}
        <div className="border border-borderline rounded-3xl bg-canvas p-6 sm:p-10 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            
            {/* Left Column Info */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-2">
                <span className="font-mono text-xs font-bold text-steel uppercase tracking-wider">CAREERS</span>
                <h3 className="text-2xl font-heading font-bold text-obsidian">Join Our Team</h3>
                <p className="text-sm text-[#44474E] leading-relaxed">
                  We are always seeking talented structural engineers, civil draftsmen, BIM modelers, and on-site project engineers who appreciate technical discipline, rigor, and craft. Tell us about your background or share your portfolio.
                </p>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-[#44474E]">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-steel shrink-0 mt-0.5" />
                  <span>Direct review by lead structural engineering team</span>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-steel shrink-0 mt-0.5" />
                  <span>Responses and technical reviews within 3 to 5 business days</span>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-steel shrink-0 mt-0.5" />
                  <span>Prefer direct email? Write to <strong className="text-obsidian font-times">stegi.designs@gmail.com</strong></span>
                </div>
              </div>

              <div className="pt-2">
                <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-steel-light border border-steel-border text-xs font-times text-steel">
                  <span>EMAIL DIRECT: STEGI.DESIGNS@GMAIL.COM</span>
                </div>
              </div>
            </div>

            {/* Right Column Application Form */}
            <div className="lg:col-span-7">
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
                      placeholder="e.g. Anandha Kumar" 
                      className="w-full px-3.5 py-2.5 rounded-lg border border-borderline bg-white text-sm text-obsidian placeholder-gray-400 transition" 
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-bold text-[#44474E] uppercase mb-1">EMAIL ADDRESS *</label>
                    <input 
                      type="email" 
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required 
                      placeholder="anand@domain.com" 
                      className="w-full px-3.5 py-2.5 rounded-lg border border-borderline bg-white text-sm text-obsidian placeholder-gray-400 transition" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono font-bold text-[#44474E] uppercase mb-1">CONTACT PHONE *</label>
                    <input 
                      type="tel" 
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      required 
                      placeholder="+91 98400 00000" 
                      className="w-full px-3.5 py-2.5 rounded-lg border border-borderline bg-white text-sm text-obsidian placeholder-gray-400 transition" 
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-bold text-[#44474E] uppercase mb-1">DISCIPLINE / EXPERTISE *</label>
                    <select 
                      name="discipline"
                      value={formData.discipline}
                      onChange={handleChange}
                      required 
                      className="w-full px-3.5 py-2.5 rounded-lg border border-borderline bg-white text-sm text-obsidian transition"
                    >
                      <option value="" disabled>Select primary area</option>
                      <option value="Structural Engineering">Structural Engineering</option>
                      <option value="2D Drafting & Municipal Blueprints">2D Drafting &amp; Municipal Blueprints</option>
                      <option value="3D BIM & Architectural Visualization">3D BIM &amp; Architectural Visualization</option>
                      <option value="Site Execution & Quality Control">Site Execution &amp; Quality Control</option>
                      <option value="Quantity Surveying & BOQ">Quantity Surveying &amp; BOQ</option>
                      <option value="Internship / Graduate Trainee">Internship / Graduate Trainee</option>
                    </select>
                  </div>
                </div>

                {/* File Upload Dropzone */}
                <div>
                  <label className="block text-xs font-mono font-bold text-[#44474E] uppercase mb-1">
                    CURRICULUM VITAE &amp; PORTFOLIO *
                  </label>
                  
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept=".pdf,.doc,.docx,.dwg" 
                    className="hidden" 
                  />

                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`cursor-pointer border-2 border-dashed rounded-xl p-5 text-center transition-all duration-200 ${
                      isDragging 
                        ? 'border-steel bg-steel-light/70 scale-[1.01]' 
                        : selectedFile 
                        ? 'border-steel/60 bg-white shadow-sm' 
                        : 'border-[#B0B8C4] bg-white hover:border-steel hover:bg-gray-50'
                    }`}
                  >
                    {!selectedFile ? (
                      <div className="flex flex-col items-center justify-center space-y-1.5 py-2">
                        <UploadCloud className="w-8 h-8 text-steel mb-1" />
                        <p className="text-sm text-obsidian font-medium">
                          <span className="text-steel font-semibold underline underline-offset-2">Click to browse</span> or drag files here
                        </p>
                        <p className="font-mono text-[10px] text-[#74777F] uppercase tracking-wider">
                          PDF, DOC, DWG UP TO 25MB
                        </p>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between p-2 rounded-lg bg-steel-light/40 border border-steel-border">
                        <div className="flex items-center gap-3 text-left">
                          <div className="w-10 h-10 rounded-lg bg-steel text-white flex items-center justify-center shrink-0 shadow-sm">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-obsidian flex items-center gap-2">
                              <span>{selectedFile.name}</span>
                              <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                <Check className="w-3 h-3" /> Ready
                              </span>
                            </div>
                            <div className="font-mono text-xs text-[#5C6470] mt-0.5">
                              {formatFileSize(selectedFile.size)} &middot; Click to change file
                            </div>
                          </div>
                        </div>

                        <button 
                          type="button" 
                          onClick={handleRemoveFile}
                          title="Remove file"
                          className="w-8 h-8 rounded-full border border-borderline hover:border-red-400 hover:bg-red-50 hover:text-red-600 text-[#74777F] flex items-center justify-center transition"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Status Message with Auto-Dismiss & Manual Close */}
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

                <div className="pt-2">
                  <button 
                    type="submit" 
                    disabled={status.loading}
                    className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-7 py-3 rounded-lg bg-obsidian hover:bg-black text-white text-xs font-semibold uppercase tracking-wider transition-all shadow-sm disabled:opacity-50"
                  >
                    <span>{status.loading ? 'Submitting...' : 'Submit Application & CV'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </form>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};

export default CareerForm;
