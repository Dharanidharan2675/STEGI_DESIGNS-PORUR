const express = require('express');
const router = express.Router();
const Career = require('../models/Career');
const { sendCareerEmail } = require('../services/emailService');
const { getStatus } = require('../config/db');

let memoryCareers = [];

// POST /api/careers
router.post('/', async (req, res) => {
  try {
    const { 
      name, 
      email, 
      phone, 
      position, 
      discipline, 
      resumeFileName, 
      resumeFileSize, 
      resumeBase64, 
      portfolioUrl, 
      notes, 
      recipientEmail 
    } = req.body;

    const finalPosition = discipline || position || 'General Engineering';
    const finalFile = resumeFileName || (portfolioUrl ? 'Link Provided' : 'Resume Attached');

    if (!name || !email || !phone) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields.' });
    }

    let savedItem;
    if (getStatus().connected) {
      const career = new Career({ 
        name, 
        email, 
        phone, 
        position: finalPosition, 
        experience: 'IS 456/800 Competency', 
        portfolio: finalFile, 
        notes: notes || '' 
      });
      savedItem = await career.save();
    } else {
      savedItem = {
        _id: 'car-' + Date.now(),
        name,
        email,
        phone,
        position: finalPosition,
        discipline: finalPosition,
        resumeFileName: finalFile,
        resumeFileSize: resumeFileSize || '',
        status: 'Under Review',
        appliedAt: new Date()
      };
      memoryCareers.unshift(savedItem);
    }

    let emailDispatched = false;
    let emailProvider = 'none';
    try {
      const mailResult = await sendCareerEmail({
        name,
        email,
        phone,
        discipline: finalPosition,
        resumeFileName: finalFile,
        resumeBase64: resumeBase64 || null
      }, recipientEmail);
      emailDispatched = Boolean(mailResult && mailResult.success && !mailResult.simulated);
      emailProvider = mailResult?.provider || 'none';
    } catch (mailErr) {
      console.warn('Mail send error:', mailErr.message);
    }

    res.status(201).json({
      success: true,
      emailDispatched,
      emailProvider,
      message: emailDispatched
        ? 'Job application submitted successfully with resume attached and sent to HR email.'
        : 'Job application saved successfully.',
      data: savedItem
    });
  } catch (error) {
    console.error('Error creating career entry:', error);
    res.status(500).json({ success: false, message: 'Server error processing application.' });
  }
});

// GET /api/careers
router.get('/', async (req, res) => {
  try {
    if (getStatus().connected) {
      const list = await Career.find().sort({ appliedAt: -1 });
      return res.json({ success: true, count: list.length, data: list });
    }
    res.json({ success: true, count: memoryCareers.length, data: memoryCareers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
