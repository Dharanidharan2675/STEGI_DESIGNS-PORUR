-- STEGI Designs & Construction — Initial PostgreSQL Schema

CREATE TABLE IF NOT EXISTS enquiries (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  service TEXT NOT NULL DEFAULT 'General Project Consultation',
  plot_size TEXT NOT NULL DEFAULT 'Not specified',
  budget TEXT NOT NULL DEFAULT 'Prefer to discuss',
  message TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'New'
    CHECK (status IN ('New', 'Contacted', 'In Progress', 'Completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS careers (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  position TEXT NOT NULL,
  experience TEXT NOT NULL DEFAULT 'IS 456/800 Competency',
  portfolio TEXT NOT NULL DEFAULT '',
  resume_file_name TEXT NOT NULL DEFAULT '',
  resume_file_size TEXT NOT NULL DEFAULT '',
  resume_blob_key TEXT,
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Under Review'
    CHECK (status IN ('Under Review', 'Shortlisted', 'Interview Scheduled', 'Archived')),
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL
    CHECK (category IN ('elevation', 'residential', 'construction')),
  scale TEXT NOT NULL,
  description TEXT NOT NULL,
  image TEXT NOT NULL,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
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
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed default studio settings row
INSERT INTO settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

-- Seed initial portfolio projects (matching server/routes/projectRoutes.js)
INSERT INTO projects (title, category, scale, description, image, featured)
SELECT v.title, v.category, v.scale, v.description, v.image, v.featured
FROM (VALUES
  ('The Aurora Modern Villa', 'elevation', '3,400 sq.ft', 'G+2 Contemporary elevation featuring warm timber louvers & cantilevered balconies.', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80', TRUE),
  ('Horizon Courtyard Home', 'residential', '2,800 sq.ft', 'Vastu-aligned internal courtyard floor plan with cross-ventilation corridors.', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80', TRUE),
  ('Apex Commercial & Studio', 'construction', '5,200 sq.ft', 'Full turnkey structural casting, brickwork, and MEP execution delivered on schedule.', 'https://images.unsplash.com/photo-1541888946425-d0fbb186f5f7?auto=format&fit=crop&w=800&q=80', TRUE),
  ('Stone & Glass Residence', 'elevation', '4,100 sq.ft', 'Modern rustic elevation blending natural slate stone cladding with floor-to-ceiling glazing.', 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80', FALSE),
  ('Emerald Garden Bungalow', 'residential', '2,600 sq.ft', 'Smart multi-generational floor planning with independent terrace access & landscape integration.', 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=800&q=80', FALSE),
  ('Oakwood Executive Residence', 'construction', '3,900 sq.ft', 'Full construction with premium plumbing, electrical conduits, plastering, and waterproofing.', 'https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?auto=format&fit=crop&w=800&q=80', FALSE)
) AS v(title, category, scale, description, image, featured)
WHERE NOT EXISTS (SELECT 1 FROM projects);
