-- Default CivicAI Departments
INSERT INTO departments (code, name, description)
VALUES
  ('ROADS', 'Roads & Infrastructure', 'Potholes, damaged roads, broken footpaths, and signage'),
  ('SANITATION', 'Solid Waste & Sanitation', 'Garbage accumulation, illegal dumping, and overflowing bins'),
  ('WATER', 'Water Supply', 'Pipe bursts, water leaks, and contamination issues'),
  ('ELECTRICAL', 'Streetlights & Electrical', 'Non-working streetlights and exposed electrical hazards'),
  ('DRAINAGE', 'Stormwater & Drainage', 'Blocked drains, sewage overflow, and localized flooding'),
  ('SAFETY', 'Public Safety & Hazards', 'Open manholes, fallen trees, and urgent public hazards'),
  ('GENERAL', 'General Municipal Services', 'Other civic grievances requiring triage')
ON CONFLICT (code) DO NOTHING;
