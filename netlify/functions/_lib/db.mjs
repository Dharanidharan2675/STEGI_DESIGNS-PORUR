import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, default: '' },
  service: { type: String, default: 'General Project Consultation' },
  plotSize: { type: String, default: 'Not specified' },
  budget: { type: String, default: 'Prefer to discuss' },
  message: { type: String, default: '' },
  status: {
    type: String,
    enum: ['New', 'Contacted', 'In Progress', 'Completed'],
    default: 'New'
  },
  createdAt: { type: Date, default: Date.now }
});

const careerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  position: { type: String, required: true },
  experience: { type: String, default: 'IS 456/800 Competency' },
  portfolio: { type: String, default: '' },
  resumeFileName: { type: String, default: '' },
  resumeFileSize: { type: String, default: '' },
  resumeBlobKey: { type: String, default: null },
  notes: { type: String, default: '' },
  status: {
    type: String,
    enum: ['Under Review', 'Shortlisted', 'Interview Scheduled', 'Archived'],
    default: 'Under Review'
  },
  appliedAt: { type: Date, default: Date.now }
});

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: {
    type: String,
    required: true,
    enum: ['elevation', 'residential', 'construction']
  },
  scale: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String, required: true },
  featured: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const settingsSchema = new mongoose.Schema({
  companyName: { type: String, default: 'STEGI' },
  phone: { type: String, default: '+91 90251 36398' },
  phoneDial: { type: String, default: '+919025136398' },
  whatsapp: { type: String, default: '919025136398' },
  email: { type: String, default: 'stegi.designs@gmail.com' },
  instagram: {
    type: String,
    default: 'https://www.instagram.com/stegi_designs?srtk=OG14eDlyMjNhYm01'
  },
  instagramHandle: { type: String, default: '@stegi_designs' },
  serviceCoverage: {
    type: String,
    default:
      'Providing architectural design, 3D elevations, plan approvals, and construction services. Digital architectural services available worldwide.'
  },
  updatedAt: { type: Date, default: Date.now }
});

export const Enquiry =
  mongoose.models.Enquiry || mongoose.model('Enquiry', enquirySchema);
export const Career =
  mongoose.models.Career || mongoose.model('Career', careerSchema);
export const Project =
  mongoose.models.Project || mongoose.model('Project', projectSchema);
export const Settings =
  mongoose.models.Settings || mongoose.model('Settings', settingsSchema);

let connectPromise = null;

export async function connectMongo() {
  const uri = Netlify.env.get('MONGODB_URI');
  if (!uri) {
    return {
      connected: false,
      mode: 'MONGODB_URI not configured'
    };
  }

  if (mongoose.connection.readyState === 1) {
    return { connected: true, mode: 'MongoDB Atlas' };
  }

  if (!connectPromise) {
    connectPromise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 5
      })
      .catch((err) => {
        connectPromise = null;
        throw err;
      });
  }

  try {
    await connectPromise;
    return { connected: true, mode: 'MongoDB Atlas' };
  } catch (err) {
    return {
      connected: false,
      mode: 'MongoDB connection failed',
      error: err?.message || 'Unable to connect to MongoDB'
    };
  }
}

export const DEFAULT_SETTINGS = {
  companyName: 'STEGI',
  phone: '+91 90251 36398',
  phoneDial: '+919025136398',
  whatsapp: '919025136398',
  email: 'stegi.designs@gmail.com',
  instagram: 'https://www.instagram.com/stegi_designs?srtk=OG14eDlyMjNhYm01',
  instagramHandle: '@stegi_designs',
  serviceCoverage:
    'Providing architectural design, 3D elevations, plan approvals, and construction services. Digital architectural services available worldwide.'
};

export const INITIAL_PROJECTS = [
  {
    _id: 'proj-1',
    title: 'The Aurora Modern Villa',
    category: 'elevation',
    scale: '3,400 sq.ft',
    description:
      'G+2 Contemporary elevation featuring warm timber louvers & cantilevered balconies.',
    image:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
    featured: true
  },
  {
    _id: 'proj-2',
    title: 'Horizon Courtyard Home',
    category: 'residential',
    scale: '2,800 sq.ft',
    description:
      'Vastu-aligned internal courtyard floor plan with cross-ventilation corridors.',
    image:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80',
    featured: true
  },
  {
    _id: 'proj-3',
    title: 'Apex Commercial & Studio',
    category: 'construction',
    scale: '5,200 sq.ft',
    description:
      'Full turnkey structural casting, brickwork, and MEP execution delivered on schedule.',
    image:
      'https://images.unsplash.com/photo-1541888946425-d0fbb186f5f7?auto=format&fit=crop&w=800&q=80',
    featured: true
  },
  {
    _id: 'proj-4',
    title: 'Stone & Glass Residence',
    category: 'elevation',
    scale: '4,100 sq.ft',
    description:
      'Modern rustic elevation blending natural slate stone cladding with floor-to-ceiling glazing.',
    image:
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80',
    featured: false
  },
  {
    _id: 'proj-5',
    title: 'Emerald Garden Bungalow',
    category: 'residential',
    scale: '2,600 sq.ft',
    description:
      'Smart multi-generational floor planning with independent terrace access & landscape integration.',
    image:
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=800&q=80',
    featured: false
  },
  {
    _id: 'proj-6',
    title: 'Oakwood Executive Residence',
    category: 'construction',
    scale: '3,900 sq.ft',
    description:
      'Full construction with premium plumbing, electrical conduits, plastering, and waterproofing.',
    image:
      'https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?auto=format&fit=crop&w=800&q=80',
    featured: false
  }
];
