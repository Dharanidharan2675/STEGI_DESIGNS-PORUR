/**
 * app.js - STEGI Designs & Construction Client Script
 * Ultra-fast parallel form submissions (Enquiry & Career with File Upload),
 * auto-removing success notifications, direct WhatsApp & Phone app connections, and modal interactions.
 */

const STEGI_CONFIG = {
  companyName: 'STEGI Designs & Construction',
  phone: '+91 90251 36398',
  phoneDial: '+919025136398',
  whatsappNumber: '919025136398',
  email: 'stegi.designs@gmail.com',
  instagramUrl: 'https://www.instagram.com/stegi_designs?srtk=OG14eDlyMjNhYm01',
  instagramHandle: 'stegi_designs'
};

// Global file state for career application
let uploadedCareerFile = null;
let uploadedCareerBase64 = '';
let activeToastTimer = null;
let activeModalTimer = null;

document.addEventListener('DOMContentLoaded', () => {
  initPageLoader();
  initNetworkMonitor();
  initMobileNavigation();
  initCareerFileUpload();
  initForms();
  initSmoothScroll();
});

// Responsive Page Preloader Dismissal
function initPageLoader() {
  const loader = document.getElementById('stegiPageLoader') || document.getElementById('skeletonScreen');
  if (loader) {
    const dismiss = () => {
      loader.classList.add('is-hidden');
      setTimeout(() => {
        if (loader.parentNode) loader.remove();
      }, 400);
    };

    if (document.readyState === 'complete') {
      setTimeout(dismiss, 350);
    } else {
      window.addEventListener('load', () => setTimeout(dismiss, 350));
      setTimeout(dismiss, 1200); // Safety fallback
    }
  }
}

// Real-Time Network Monitor (Offline / Online detection)
function initNetworkMonitor() {
  const overlay = document.getElementById('offlineOverlay');
  const retryBtn = document.getElementById('retryNetworkBtn');

  function updateStatus() {
    if (!navigator.onLine) {
      if (overlay) overlay.classList.remove('hidden');
    } else {
      if (overlay) overlay.classList.add('hidden');
    }
  }

  window.addEventListener('online', () => {
    updateStatus();
    showToast('✓ Network connection restored.', 'success');
  });

  window.addEventListener('offline', updateStatus);

  if (retryBtn) {
    retryBtn.addEventListener('click', async () => {
      retryBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin text-xs"></i> <span>Testing Connection...</span>';
      try {
        await fetch('logo.png?probe=' + Date.now(), { method: 'HEAD', cache: 'no-store' });
        updateStatus();
        showToast('✓ Online connection confirmed.', 'success');
      } catch (e) {
        showToast('Still offline. Please check your network or Wi-Fi.', 'error');
      } finally {
        retryBtn.innerHTML = '<i class="fa-solid fa-rotate-right text-xs"></i> <span>Retry Connection</span>';
      }
    });
  }

  updateStatus();
}

// Mobile Drawer & Navigation
function initMobileNavigation() {
  const menuBtn = document.getElementById('mobileMenuBtn');
  const closeBtn = document.getElementById('closeMobileMenuBtn');
  const drawer = document.getElementById('mobileDrawer');
  const backdrop = document.getElementById('mobileDrawerBackdrop');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  function openMenu() {
    if (drawer && backdrop) {
      backdrop.classList.remove('hidden');
      drawer.classList.remove('translate-x-full');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeMenu() {
    if (drawer && backdrop) {
      drawer.classList.add('translate-x-full');
      backdrop.classList.add('hidden');
      document.body.style.overflow = '';
    }
  }

  if (menuBtn) menuBtn.addEventListener('click', openMenu);
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);
  if (backdrop) backdrop.addEventListener('click', closeMenu);

  mobileNavLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });
}

// Resume File Drag & Drop + Browse Handler
function initCareerFileUpload() {
  const dropzone = document.getElementById('careerDropzone');
  const fileInput = document.getElementById('careerFileInput');
  const promptView = document.getElementById('dropzonePrompt');
  const previewView = document.getElementById('dropzoneFilePreview');
  const previewName = document.getElementById('previewFileName');
  const previewSize = document.getElementById('previewFileSize');
  const removeBtn = document.getElementById('removeFileBtn');

  if (!dropzone || !fileInput) return;

  function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  function handleFile(file) {
    if (!file) return;

    // Check size limit (25MB)
    const maxBytes = 25 * 1024 * 1024;
    if (file.size > maxBytes) {
      showToast('File size exceeds the 25MB limit. Please choose a smaller file.', 'error');
      return;
    }

    // Check extension
    const allowed = ['.pdf', '.doc', '.docx', '.dwg'];
    const lowerName = file.name.toLowerCase();
    const isAllowed = allowed.some(ext => lowerName.endsWith(ext));

    if (!isAllowed) {
      showToast('Please upload a PDF, DOC, DOCX, or DWG file.', 'error');
      return;
    }

    uploadedCareerFile = file;

    // Update UI Preview
    if (previewName) previewName.textContent = file.name;
    if (previewSize) previewSize.textContent = `${formatBytes(file.size)} • Click to change file`;
    if (promptView) promptView.classList.add('hidden');
    if (previewView) previewView.classList.remove('hidden');
    dropzone.classList.add('border-steel', 'bg-steel-light/20');

    // Read Base64
    const reader = new FileReader();
    reader.onload = () => {
      uploadedCareerBase64 = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function resetFile(e) {
    if (e) e.stopPropagation();
    uploadedCareerFile = null;
    uploadedCareerBase64 = '';
    fileInput.value = '';
    if (promptView) promptView.classList.remove('hidden');
    if (previewView) previewView.classList.add('hidden');
    dropzone.classList.remove('border-steel', 'bg-steel-light/20');
  }

  dropzone.addEventListener('click', () => {
    fileInput.click();
  });

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  });

  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropzone.classList.add('border-steel', 'bg-steel-light/50', 'scale-[1.01]');
  });

  dropzone.addEventListener('dragleave', (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropzone.classList.remove('border-steel', 'bg-steel-light/50', 'scale-[1.01]');
  });

  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropzone.classList.remove('border-steel', 'bg-steel-light/50', 'scale-[1.01]');
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  });

  if (removeBtn) {
    removeBtn.addEventListener('click', resetFile);
  }
}

// Smooth scrolling with offset for sticky navbar
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '') return;
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        const navHeight = 72;
        const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - navHeight;
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
}

// Fast Form Handlers: Project Enquiry & Career Application
function initForms() {
  // 1. Project Enquiry Form
  const enquiryForm = document.getElementById('enquiryForm');
  if (enquiryForm) {
    enquiryForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = enquiryForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;

      const name = document.getElementById('enqName')?.value || '';
      const phone = document.getElementById('enqPhone')?.value || '';
      const email = document.getElementById('enqEmail')?.value || '';
      const service = document.getElementById('enqService')?.value || 'General Consultation';
      const message = document.getElementById('enqMessage')?.value || '';

      if (!name || !phone) {
        showToast('Please enter your Full Name and Contact Phone.', 'error');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="inline-flex items-center gap-2"><i class="fa-solid fa-spinner fa-spin"></i> Submitting...</span>';

      const mailtoSubject = encodeURIComponent(`[STEGI Project Enquiry] ${service} - ${name}`);
      const mailtoBody = encodeURIComponent(
        `Name: ${name}\n` +
        `Phone / WhatsApp: ${phone}\n` +
        `Email: ${email || 'Not Provided'}\n` +
        `Required Service: ${service}\n\n` +
        `Project Scope & Site Details:\n${message}`
      );
      const mailtoUrl = `mailto:stegi.designs@gmail.com?subject=${mailtoSubject}&body=${mailtoBody}`;

      const waText = encodeURIComponent(
        `*New Project Enquiry for STEGI Designs*\n\n` +
        `*Name:* ${name}\n` +
        `*Phone:* ${phone}\n` +
        `*Email:* ${email || 'Not Provided'}\n` +
        `*Service:* ${service}\n\n` +
        `*Scope & Details:*\n${message}`
      );
      const waUrl = `https://wa.me/919025136398?text=${waText}`;

      // If browsing as static file, provide instant 1-click dispatch without delay
      if (window.location.protocol === 'file:') {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
        showEmailNoticeModal({
          title: 'Direct Dispatch to stegi.designs@gmail.com',
          badge: 'DIRECT INTAKE DISPATCH',
          message: 'Your enquiry is ready! To deliver it instantly to <strong>stegi.designs@gmail.com</strong> or our engineering lead, choose your preferred method below:',
          emailUrl: mailtoUrl,
          whatsappUrl: waUrl,
          data: { name, phone, email, service, message }
        });
        return;
      }

      // Fast parallel execution: Local MERN API (<20ms) + FormSubmit with strict 3.5s timeout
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
          "Full Name": name,
          "Phone / WhatsApp": phone,
          "Email Address": email || 'Not Provided',
          "Required Service": service,
          "Project Scope & Site Details": message,
          "_subject": `[STEGI Project Enquiry] ${service} - ${name}`,
          "_template": "table"
        })
      })
        .then(async (res) => {
          clearTimeout(timeoutId);
          return await res.json().catch(() => null);
        })
        .catch(() => {
          clearTimeout(timeoutId);
          return null;
        });

      const localApiPromise = fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, service, message })
      })
        .then(async (res) => res.ok ? await res.json().catch(() => ({ success: true })) : null)
        .catch(() => null);

      const [fsRes, apiRes] = await Promise.allSettled([formSubmitPromise, localApiPromise]);
      const fsData = fsRes.status === 'fulfilled' ? fsRes.value : null;
      const apiData = apiRes.status === 'fulfilled' ? apiRes.value : null;

      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;

      const isDelivered = (fsData && (fsData.success === 'true' || fsData.success === true)) || 
                          (apiData && apiData.success === true);
      const isActivationRequired = fsData && fsData.message && fsData.message.toLowerCase().includes('activat');

      if (isDelivered) {
        showToast('✓ Enquiry received! Delivered to stegi.designs@gmail.com. We will respond within 24 hours.', 'success');
        enquiryForm.reset();
      } else if (isActivationRequired) {
        showEmailNoticeModal({
          title: 'Action Required: Activate stegi.designs@gmail.com',
          badge: 'ONE-TIME ACTIVATION REQUIRED',
          message: 'FormSubmit sent an activation confirmation email to <strong>stegi.designs@gmail.com</strong>. Click "Activate Form" inside the email once. In the meantime, deliver directly below:',
          emailUrl: mailtoUrl,
          whatsappUrl: waUrl,
          data: { name, phone, email, service, message }
        });
      } else {
        showToast('✓ Enquiry recorded! You can also confirm instant dispatch below.', 'success');
        showEmailNoticeModal({
          title: 'Direct Project Enquiry Dispatch',
          badge: 'DIRECT INTAKE DISPATCH',
          message: 'Enquiry details captured. Send directly to <strong>stegi.designs@gmail.com</strong> or WhatsApp with one click:',
          emailUrl: mailtoUrl,
          whatsappUrl: waUrl,
          data: { name, phone, email, service, message }
        });
      }
    });
  }

  // 2. Career Application Form
  const careerForm = document.getElementById('careerForm');
  if (careerForm) {
    careerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = careerForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;

      const name = document.getElementById('careerName')?.value || '';
      const email = document.getElementById('careerEmail')?.value || '';
      const phone = document.getElementById('careerPhone')?.value || '';
      const discipline = document.getElementById('careerDiscipline')?.value || '';

      if (!name || !email || !phone || !discipline) {
        showToast('Please fill out all required career fields (*).', 'error');
        return;
      }

      if (!uploadedCareerFile) {
        showToast('Please upload or drag your Resume / CV file (*).', 'error');
        const dropzone = document.getElementById('careerDropzone');
        if (dropzone) {
          dropzone.classList.add('border-red-400', 'bg-red-50/50');
          setTimeout(() => dropzone.classList.remove('border-red-400', 'bg-red-50/50'), 2500);
        }
        return;
      }

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="inline-flex items-center gap-2"><i class="fa-solid fa-spinner fa-spin"></i> Submitting CV...</span>';

      const fileName = uploadedCareerFile.name;
      const fileSize = (uploadedCareerFile.size / (1024 * 1024)).toFixed(2) + ' MB';

      const mailtoCareerSubject = encodeURIComponent(`[STEGI Career Application] ${discipline} - ${name}`);
      const mailtoCareerBody = encodeURIComponent(
        `Full Name: ${name}\n` +
        `Email: ${email}\n` +
        `Phone: ${phone}\n` +
        `Discipline: ${discipline}\n` +
        `Resume Attached: ${fileName} (${fileSize})\n\n` +
        `Please find attached my resume file (${fileName}).`
      );
      const mailtoCareerUrl = `mailto:stegi.designs@gmail.com?subject=${mailtoCareerSubject}&body=${mailtoCareerBody}`;

      const waCareerText = encodeURIComponent(
        `*New Career Application for STEGI Designs*\n\n` +
        `*Name:* ${name}\n` +
        `*Email:* ${email}\n` +
        `*Phone:* ${phone}\n` +
        `*Discipline:* ${discipline}\n` +
        `*Resume File:* ${fileName} (${fileSize})\n\n` +
        `I am also mailing my resume file to stegi.designs@gmail.com.`
      );
      const waCareerUrl = `https://wa.me/919025136398?text=${waCareerText}`;

      if (window.location.protocol === 'file:') {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
        showEmailNoticeModal({
          title: 'Direct Career Intake to stegi.designs@gmail.com',
          badge: 'HR INTAKE DISPATCH',
          message: `Application prepared! Click below to send directly to the structural team. Remember to attach <strong>${fileName}</strong> before sending:`,
          emailUrl: mailtoCareerUrl,
          whatsappUrl: waCareerUrl,
          isCareer: true,
          fileName
        });
        return;
      }

      // Fast parallel execution: Local MERN backend (<30ms) + FormSubmit with strict 4s timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const formData = new FormData(careerForm);
      const formSubmitPromise = fetch('https://formsubmit.co/ajax/stegi.designs@gmail.com', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Accept': 'application/json' },
        body: formData
      })
        .then(async (res) => {
          clearTimeout(timeoutId);
          return await res.json().catch(() => null);
        })
        .catch(() => {
          clearTimeout(timeoutId);
          return null;
        });

      const localApiPromise = fetch('/api/careers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          discipline,
          resumeFileName: fileName,
          resumeFileSize: fileSize,
          resumeBase64: uploadedCareerBase64
        })
      })
        .then(async (res) => res.ok ? await res.json().catch(() => ({ success: true })) : null)
        .catch(() => null);

      const [fsRes, apiRes] = await Promise.allSettled([formSubmitPromise, localApiPromise]);
      const fsData = fsRes.status === 'fulfilled' ? fsRes.value : null;
      const apiData = apiRes.status === 'fulfilled' ? apiRes.value : null;

      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;

      const isDelivered = (fsData && (fsData.success === 'true' || fsData.success === true)) || 
                          (apiData && apiData.success === true);
      const isActivationRequired = fsData && fsData.message && fsData.message.toLowerCase().includes('activat');

      if (isDelivered) {
        showToast(`✓ Application and resume (${fileName}) received! We will respond within 3 to 5 business days.`, 'success');
        careerForm.reset();
        const removeBtn = document.getElementById('removeFileBtn');
        if (removeBtn) removeBtn.click();
      } else if (isActivationRequired) {
        showEmailNoticeModal({
          title: 'Action Required: Activate stegi.designs@gmail.com',
          badge: 'HR INTAKE ACTIVATION',
          message: `FormSubmit sent an activation link to <strong>stegi.designs@gmail.com</strong>. Open the inbox and click "Activate Form" once. In the meantime, deliver directly with <strong>${fileName}</strong>:`,
          emailUrl: mailtoCareerUrl,
          whatsappUrl: waCareerUrl,
          isCareer: true,
          fileName
        });
      } else {
        showToast(`✓ Application recorded! You can confirm direct dispatch below.`, 'success');
        showEmailNoticeModal({
          title: 'Direct Resume Intake to HR',
          badge: 'HR APPLICATION DISPATCH',
          message: `Click below to send directly to <strong>stegi.designs@gmail.com</strong>. Remember to attach <strong>${fileName}</strong>:`,
          emailUrl: mailtoCareerUrl,
          whatsappUrl: waCareerUrl,
          isCareer: true,
          fileName
        });
      }
    });
  }
}

// Modal helper with automatic dismissal & close button
function showEmailNoticeModal(opts) {
  if (activeModalTimer) clearTimeout(activeModalTimer);

  let modal = document.getElementById('stegiDispatchModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'stegiDispatchModal';
    document.body.appendChild(modal);
  }

  modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian/70 backdrop-blur-sm transition-opacity duration-300';
  modal.innerHTML = `
    <div class="relative w-full max-w-lg rounded-2xl bg-[#FBF9F5] border border-borderline p-6 sm:p-7 shadow-2xl text-obsidian space-y-5 animate-in fade-in zoom-in-95 duration-200">
      
      <!-- Close button -->
      <button id="closeDispatchModal" class="absolute top-4 right-4 text-gray-400 hover:text-obsidian p-1 rounded-lg transition" aria-label="Close modal">
        <i class="fa-solid fa-xmark text-lg"></i>
      </button>

      <!-- Badge & Title -->
      <div class="space-y-1.5 pr-6">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wider bg-steel/10 text-steel border border-steel/20 uppercase">
          ${opts.badge || 'COMMUNICATION DISPATCH'}
        </span>
        <h3 class="text-xl font-heading font-bold text-obsidian">
          ${opts.title}
        </h3>
      </div>

      <!-- Informative Message -->
      <div class="text-xs sm:text-sm text-[#44474E] leading-relaxed bg-white p-4 rounded-xl border border-borderline">
        ${opts.message}
      </div>

      ${opts.isCareer && opts.fileName ? `
        <div class="flex items-center gap-2 p-2.5 rounded-lg bg-steel-light border border-steel-border text-xs text-steel font-mono">
          <i class="fa-solid fa-paperclip"></i>
          <span>Resume File: <strong>${opts.fileName}</strong></span>
        </div>
      ` : ''}

      <!-- Action Buttons -->
      <div class="space-y-2.5 pt-1">
        <a href="${opts.emailUrl}" class="flex items-center justify-center gap-2.5 w-full py-3 px-4 rounded-xl bg-obsidian hover:bg-black text-white text-xs font-semibold uppercase tracking-wider transition shadow-sm">
          <i class="fa-solid fa-envelope"></i>
          <span>Open Email Client &amp; Send to stegi.designs@gmail.com</span>
        </a>

        <a href="${opts.whatsappUrl}" target="_blank" rel="noopener noreferrer" class="flex items-center justify-center gap-2.5 w-full py-3 px-4 rounded-xl bg-whatsapp hover:bg-whatsapp-dark text-white text-xs font-semibold uppercase tracking-wider transition shadow-sm">
          <i class="fa-brands fa-whatsapp text-sm"></i>
          <span>Send Directly via WhatsApp (+91 90251 36398)</span>
        </a>
      </div>

      <!-- Footer Note with auto-dismiss notice -->
      <div class="flex items-center justify-between text-xs text-[#5C6470] pt-1 font-mono">
        <span id="modalCountdown" class="text-[11px] text-gray-400">Auto-closing in 15s</span>
        <button id="dismissDispatchModal" class="hover:text-obsidian underline underline-offset-2 transition">
          Dismiss Now
        </button>
      </div>

    </div>
  `;

  const closeBtn = modal.querySelector('#closeDispatchModal');
  const dismissBtn = modal.querySelector('#dismissDispatchModal');
  const closeModal = () => {
    if (activeModalTimer) clearTimeout(activeModalTimer);
    modal.classList.add('opacity-0', 'pointer-events-none');
    setTimeout(() => {
      modal.remove();
    }, 300);
  };

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (dismissBtn) dismissBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  // Automatically dismiss after 15 seconds
  activeModalTimer = setTimeout(closeModal, 15000);
}

// Toast notification helper - Automatically removes itself after 5000ms
function showToast(message, type = 'info') {
  if (activeToastTimer) clearTimeout(activeToastTimer);

  let toast = document.getElementById('stegiToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'stegiToast';
    toast.className = 'fixed bottom-6 right-6 z-50 max-w-md p-4 rounded-xl shadow-2xl text-sm transition-all duration-500 transform translate-y-10 opacity-0 pointer-events-none';
    document.body.appendChild(toast);
  }

  const bgClasses = type === 'success' 
    ? 'bg-[#191C1E] text-white border border-[#2B5F8C]' 
    : type === 'error' 
    ? 'bg-rose-900 text-white border border-rose-700' 
    : 'bg-[#2B5F8C] text-white';

  toast.className = `fixed bottom-6 right-6 z-50 max-w-md p-4 rounded-xl shadow-2xl text-sm font-medium transition-all duration-500 transform translate-y-0 opacity-100 ${bgClasses}`;
  toast.innerHTML = `
    <div class="flex items-center justify-between gap-3">
      <div class="flex items-center gap-2.5">
        <i class="fa-solid ${type === 'success' ? 'fa-circle-check text-emerald-400' : type === 'error' ? 'fa-triangle-exclamation text-rose-300' : 'fa-circle-info text-blue-300'}"></i>
        <span>${message}</span>
      </div>
      <button id="closeToastBtn" class="text-gray-400 hover:text-white p-1 rounded transition" title="Close">
        <i class="fa-solid fa-xmark text-xs"></i>
      </button>
    </div>
  `;

  const closeBtn = toast.querySelector('#closeToastBtn');
  const dismissToast = () => {
    toast.classList.add('translate-y-10', 'opacity-0');
  };

  if (closeBtn) closeBtn.addEventListener('click', dismissToast);

  // Automatically dismiss after 5 seconds (5000ms)
  activeToastTimer = setTimeout(dismissToast, 5000);
}
