const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  companyName: { type: String, default: 'STEGI' },
  phone: { type: String, default: '+91 98765 43210' },
  whatsapp: { type: String, default: '919876543210' },
  email: { type: String, default: 'contact@stegi.com' },
  instagram: { type: String, default: 'https://www.instagram.com/stegi_designs?srtk=OG14eDlyMjNhYm01' },
  instagramHandle: { type: String, default: '@stegi_designs' },
  serviceCoverage: { type: String, default: 'Providing architectural design, 3D elevations, plan approvals, and construction services. Digital architectural services available worldwide.' },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Settings', settingsSchema);
