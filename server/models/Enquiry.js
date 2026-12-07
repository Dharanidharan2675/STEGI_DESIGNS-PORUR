const mongoose = require('mongoose');

const enquirySchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true },
  service: { type: String, required: true },
  plotSize: { type: String, default: 'Not specified' },
  budget: { type: String, default: 'Prefer to discuss' },
  message: { type: String, default: '' },
  status: { type: String, enum: ['New', 'Contacted', 'In Progress', 'Completed'], default: 'New' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Enquiry', enquirySchema);
