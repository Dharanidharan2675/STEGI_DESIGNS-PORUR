const express = require('express');
const router = express.Router();
const Enquiry = require('../models/Enquiry');
const { sendEnquiryEmail } = require('../services/emailService');
const { getStatus } = require('../config/db');

// In-memory store fallback when MongoDB is not connected
let memoryEnquiries = [];

// POST /api/enquiries
router.post('/', async (req, res) => {
  try {
    const { name, phone, email, service, plotSize, budget, message, recipientEmail } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ success: false, message: 'Please provide required fields (Name and Phone).' });
    }

    let savedItem;
    if (getStatus().connected) {
      const enquiry = new Enquiry({ 
        name, 
        phone, 
        email: email || '', 
        service: service || 'General Project Consultation', 
        plotSize: plotSize || 'Not specified', 
        budget: budget || 'Prefer to discuss', 
        message: message || '' 
      });
      savedItem = await enquiry.save();
    } else {
      savedItem = {
        _id: 'enq-' + Date.now(),
        name,
        phone,
        email: email || '',
        service: service || 'General Project Consultation',
        message: message || '',
        status: 'New',
        createdAt: new Date()
      };
      memoryEnquiries.unshift(savedItem);
    }

    // Dispatch email notification to given email ID (stegi.designs@gmail.com)
    let emailDispatched = false;
    let emailProvider = 'none';
    try {
      const mailResult = await sendEnquiryEmail(savedItem, recipientEmail);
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
        ? 'Enquiry submitted successfully and forwarded to email.'
        : 'Enquiry saved successfully.',
      data: savedItem
    });
  } catch (error) {
    console.error('Error creating enquiry:', error);
    res.status(500).json({ success: false, message: 'Server error processing enquiry.' });
  }
});

// GET /api/enquiries
router.get('/', async (req, res) => {
  try {
    if (getStatus().connected) {
      const list = await Enquiry.find().sort({ createdAt: -1 });
      return res.json({ success: true, count: list.length, data: list });
    }
    res.json({ success: true, count: memoryEnquiries.length, data: memoryEnquiries });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
