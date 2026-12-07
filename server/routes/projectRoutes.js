const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const { getStatus } = require('../config/db');

const initialProjects = [
  {
    _id: 'proj-1',
    title: 'The Aurora Modern Villa',
    category: 'elevation',
    scale: '3,400 sq.ft',
    description: 'G+2 Contemporary elevation featuring warm timber louvers & cantilevered balconies.',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
    featured: true
  },
  {
    _id: 'proj-2',
    title: 'Horizon Courtyard Home',
    category: 'residential',
    scale: '2,800 sq.ft',
    description: 'Vastu-aligned internal courtyard floor plan with cross-ventilation corridors.',
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80',
    featured: true
  },
  {
    _id: 'proj-3',
    title: 'Apex Commercial & Studio',
    category: 'construction',
    scale: '5,200 sq.ft',
    description: 'Full turnkey structural casting, brickwork, and MEP execution delivered on schedule.',
    image: 'https://images.unsplash.com/photo-1541888946425-d0fbb186f5f7?auto=format&fit=crop&w=800&q=80',
    featured: true
  },
  {
    _id: 'proj-4',
    title: 'Stone & Glass Residence',
    category: 'elevation',
    scale: '4,100 sq.ft',
    description: 'Modern rustic elevation blending natural slate stone cladding with floor-to-ceiling glazing.',
    image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80',
    featured: false
  },
  {
    _id: 'proj-5',
    title: 'Emerald Garden Bungalow',
    category: 'residential',
    scale: '2,600 sq.ft',
    description: 'Smart multi-generational floor planning with independent terrace access & landscape integration.',
    image: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=800&q=80',
    featured: false
  },
  {
    _id: 'proj-6',
    title: 'Oakwood Executive Residence',
    category: 'construction',
    scale: '3,900 sq.ft',
    description: 'Full construction with premium plumbing, electrical conduits, plastering, and waterproofing.',
    image: 'https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?auto=format&fit=crop&w=800&q=80',
    featured: false
  }
];

let memoryProjects = [...initialProjects];

// GET /api/projects
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    if (getStatus().connected) {
      const filter = category && category !== 'all' ? { category } : {};
      const list = await Project.find(filter).sort({ createdAt: -1 });
      if (list.length === 0 && !category) {
        await Project.insertMany(initialProjects);
        const seeded = await Project.find();
        return res.json({ success: true, count: seeded.length, data: seeded });
      }
      return res.json({ success: true, count: list.length, data: list });
    }

    let filtered = memoryProjects;
    if (category && category !== 'all') {
      filtered = memoryProjects.filter(p => p.category === category);
    }
    res.json({ success: true, count: filtered.length, data: filtered });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
