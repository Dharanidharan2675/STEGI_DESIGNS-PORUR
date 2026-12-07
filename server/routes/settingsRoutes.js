const express = require('express');
const router = express.Router();
const Settings = require('../models/Settings');
const { getStatus } = require('../config/db');

let memorySettings = {
  companyName: 'STEGI',
  phone: '+91 98765 43210',
  phoneDial: '+919876543210',
  whatsapp: '919876543210',
  email: 'contact@stegi.com',
  instagram: 'https://www.instagram.com/stegi_designs?srtk=OG14eDlyMjNhYm01',
  instagramHandle: '@stegi_designs',
  serviceCoverage: 'Providing architectural design, 3D elevations, plan approvals, and construction services. Digital architectural services available worldwide.'
};

// GET /api/settings
router.get('/', async (req, res) => {
  try {
    if (getStatus().connected) {
      let settings = await Settings.findOne();
      if (!settings) {
        settings = new Settings();
        await settings.save();
      }
      return res.json({ success: true, data: settings });
    }
    res.json({ success: true, data: memorySettings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/settings
router.put('/', async (req, res) => {
  try {
    const update = req.body;
    update.updatedAt = new Date();

    if (getStatus().connected) {
      let settings = await Settings.findOneAndUpdate({}, update, { new: true, upsert: true });
      return res.json({ success: true, data: settings });
    }

    memorySettings = { ...memorySettings, ...update };
    res.json({ success: true, data: memorySettings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
