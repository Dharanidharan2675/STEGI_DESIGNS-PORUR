import React, { createContext, useContext, useState, useEffect } from 'react';

const SiteContext = createContext();

export const useSite = () => useContext(SiteContext);

const DEFAULT_SETTINGS = {
  companyName: 'STEGI',
  phone: '+91 98765 43210',
  phoneDial: '+919876543210',
  whatsapp: '919876543210',
  email: 'contact@stegi.com',
  instagram: 'https://www.instagram.com/stegi_designs?srtk=OG14eDlyMjNhYm01',
  instagramHandle: '@stegi_designs',
  serviceCoverage: 'Providing architectural design, 3D elevations, plan approvals, and construction services. Digital architectural services available worldwide.'
};

export const SiteProvider = ({ children }) => {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('stegi_mern_settings');
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [selectedService, setSelectedService] = useState('');
  const [toast, setToast] = useState(null);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [enquiries, setEnquiries] = useState([]);
  const [careers, setCareers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Sync settings with backend
  useEffect(() => {
    fetch('/api/settings')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data) {
          setSettings(prev => ({ ...prev, ...data.data }));
          localStorage.setItem('stegi_mern_settings', JSON.stringify(data.data));
        }
      })
      .catch(() => {
        // Backend offline or local fallback
      });
  }, []);

  const showToast = (title, message, type = 'success') => {
    setToast({ title, message, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  const updateSettings = async (newSettings) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      localStorage.setItem('stegi_mern_settings', JSON.stringify(updated));
      return updated;
    });

    try {
      await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings)
      });
    } catch (e) {
      console.warn('Backend update failed, saved locally', e);
    }

    showToast('Settings Updated', 'Studio contact numbers and email updated across the site.');
  };

  const submitEnquiry = async (formData) => {
    setLoading(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, recipientEmail: settings.email })
      });
      const data = await res.json();
      setLoading(false);
      showToast('Enquiry Submitted!', `Your details have been saved and dispatched to ${settings.email}.`);
      return { success: true, data };
    } catch {
      setLoading(false);
      // Fallback: trigger client mailto draft
      const subject = `[Project Enquiry] ${formData.service} - ${formData.name}`;
      const body = `Name: ${formData.name}\nPhone: ${formData.phone}\nEmail: ${formData.email}\nService: ${formData.service}\nPlot Size: ${formData.plotSize}\nBudget: ${formData.budget}\n\nMessage:\n${formData.message}`;
      window.location.href = `mailto:${encodeURIComponent(settings.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      showToast('Enquiry Prepared!', `Email draft created for ${settings.email}.`);
      return { success: true };
    }
  };

  const submitCareer = async (formData) => {
    setLoading(true);
    try {
      const res = await fetch('/api/careers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, recipientEmail: settings.email })
      });
      const data = await res.json();
      setLoading(false);
      showToast('Application Sent!', `Your job application has been dispatched to ${settings.email}.`);
      return { success: true, data };
    } catch {
      setLoading(false);
      const subject = `[Job Application] ${formData.position} - ${formData.name}`;
      const body = `Name: ${formData.name}\nEmail: ${formData.email}\nPhone: ${formData.phone}\nPosition: ${formData.position}\nExperience: ${formData.experience}\nPortfolio: ${formData.portfolio}\n\nNotes:\n${formData.notes}`;
      window.location.href = `mailto:${encodeURIComponent(settings.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      showToast('Application Prepared!', `Application forwarded to ${settings.email}.`);
      return { success: true };
    }
  };

  const fetchAdminData = async () => {
    try {
      const [enqRes, carRes] = await Promise.all([
        fetch('/api/enquiries').then(r => r.json()),
        fetch('/api/careers').then(r => r.json())
      ]);
      if (enqRes.success) setEnquiries(enqRes.data || []);
      if (carRes.success) setCareers(carRes.data || []);
    } catch (e) {
      console.warn('Could not fetch admin data', e);
    }
  };

  return (
    <SiteContext.Provider
      value={{
        settings,
        updateSettings,
        selectedService,
        setSelectedService,
        toast,
        showToast,
        submitEnquiry,
        submitCareer,
        isAdminOpen,
        setIsAdminOpen,
        enquiries,
        careers,
        fetchAdminData,
        loading
      }}
    >
      {children}
    </SiteContext.Provider>
  );
};
