const mongoose = require('mongoose');

const careerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  position: { type: String, required: true },
  experience: { type: String, default: 'Fresher / Graduate' },
  portfolio: { type: String, default: '' },
  notes: { type: String, default: '' },
  status: { type: String, enum: ['Under Review', 'Shortlisted', 'Interview Scheduled', 'Archived'], default: 'Under Review' },
  appliedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Career', careerSchema);
