-- STEGI Designs & Construction — Cloudflare D1 (SQLite) Initial Schema

CREATE TABLE IF NOT EXISTS enquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  service TEXT NOT NULL DEFAULT 'General Project Consultation',
  plot_size TEXT NOT NULL DEFAULT 'Not specified',
  budget TEXT NOT NULL DEFAULT 'Prefer to discuss',
  message TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'New'
    CHECK (status IN ('New', 'Contacted', 'In Progress', 'Completed')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS careers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  position TEXT NOT NULL,
  experience TEXT NOT NULL DEFAULT 'IS 456/800 Competency',
  portfolio TEXT NOT NULL DEFAULT '',
  resume_file_name TEXT NOT NULL DEFAULT '',
  resume_file_size TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Under Review'
    CHECK (status IN ('Under Review', 'Shortlisted', 'Interview Scheduled', 'Archived')),
  applied_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  category TEXT NOT NULL
    CHECK (category IN ('elevation', 'residential', 'construction')),
  scale TEXT NOT NULL,
  description TEXT NOT NULL,
  image TEXT NOT NULL,
  featured INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  company_name TEXT NOT NULL DEFAULT 'STEGI',
  phone TEXT NOT NULL DEFAULT '+91 90251 36398',
  phone_dial TEXT NOT NULL DEFAULT '+919025136398',
  whatsapp TEXT NOT NULL DEFAULT '919025136398',
  email TEXT NOT NULL DEFAULT 'stegi.designs@gmail.com',
  instagram TEXT NOT NULL DEFAULT 'https://www.instagram.com/stegi_designs?srtk=OG14eDlyMjNhYm01',
  instagram_handle TEXT NOT NULL DEFAULT '@stegi_designs',
  service_coverage TEXT NOT NULL DEFAULT 'Providing architectural design, 3D elevations, plan approvals, and construction services. Digital architectural services available worldwide.',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO settings (id) VALUES (1);

INSERT INTO projects (title, category, scale, description, image, featured)
SELECT 'The Aurora Modern Villa', 'elevation', '3,400 sq.ft',
       'G+2 Contemporary elevation featuring warm timber louvers & cantilevered balconies.',
       'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80', 1
WHERE NOT EXISTS (SELECT 1 FROM projects);

INSERT INTO projects (title, category, scale, description, image, featured)
SELECT 'Horizon Courtyard Home', 'residential', '2,800 sq.ft',
       'Vastu-aligned internal courtyard floor plan with cross-ventilation corridors.',
       'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80', 1
WHERE (SELECT COUNT(*) FROM projects) = 1;

INSERT INTO projects (title, category, scale, description, image, featured)
SELECT 'Apex Commercial & Studio', 'construction', '5,200 sq.ft',
       'Full turnkey structural casting, brickwork, and MEP execution delivered on schedule.',
       'https://images.unsplash.com/photo-1541888946425-d0fbb186f5f7?auto=format&fit=crop&w=800&q=80', 1
WHERE (SELECT COUNT(*) FROM projects) = 2;

INSERT INTO projects (title, category, scale, description, image, featured)
SELECT 'Stone & Glass Residence', 'elevation', '4,100 sq.ft',
       'Modern rustic elevation blending natural slate stone cladding with floor-to-ceiling glazing.',
       'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80', 0
WHERE (SELECT COUNT(*) FROM projects) = 3;

INSERT INTO projects (title, category, scale, description, image, featured)
SELECT 'Emerald Garden Bungalow', 'residential', '2,600 sq.ft',
       'Smart multi-generational floor planning with independent terrace access & landscape integration.',
       'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=800&q=80', 0
WHERE (SELECT COUNT(*) FROM projects) = 4;

INSERT INTO projects (title, category, scale, description, image, featured)
SELECT 'Oakwood Executive Residence', 'construction', '3,900 sq.ft',
       'Full construction with premium plumbing, electrical conduits, plastering, and waterproofing.',
       'https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?auto=format&fit=crop&w=800&q=80', 0
WHERE (SELECT COUNT(*) FROM projects) = 5;
