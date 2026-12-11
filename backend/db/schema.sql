-- CivicAI PostgreSQL Schema (Member 3)

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Sequences for human-readable IDs (CIV-001, INC-001)
CREATE SEQUENCE IF NOT EXISTS complaint_code_seq START 1;
CREATE SEQUENCE IF NOT EXISTS incident_code_seq START 1;

CREATE TABLE IF NOT EXISTS departments (
  id SERIAL PRIMARY KEY,
  code VARCHAR(32) UNIQUE NOT NULL,
  name VARCHAR(120) NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) UNIQUE NOT NULL,
  phone VARCHAR(24),
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'citizen' CHECK (role IN ('citizen', 'officer', 'admin')),
  preferred_language VARCHAR(10) NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'kn')),
  department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Shared repair incidents (e.g., INC-001) that can group multiple citizen complaints
CREATE TABLE IF NOT EXISTS incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_code VARCHAR(24) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(64) NOT NULL DEFAULT 'other',
  description TEXT,
  priority VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK (priority IN ('critical', 'high', 'medium', 'low')),
  status VARCHAR(32) NOT NULL DEFAULT 'open' CHECK (
    status IN ('open', 'under_review', 'assigned', 'in_progress', 'resolved', 'rejected', 'escalated')
  ),
  department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
  assigned_officer_id UUID REFERENCES users(id) ON DELETE SET NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  address TEXT,
  sla_due_at TIMESTAMPTZ,
  escalated_at TIMESTAMPTZ,
  escalation_level INTEGER NOT NULL DEFAULT 0,
  resolution_notes TEXT,
  resolution_image_url TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Individual citizen complaints (e.g., CIV-001, CIV-002) linked to an incident
CREATE TABLE IF NOT EXISTS complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_code VARCHAR(24) UNIQUE NOT NULL,
  incident_id UUID REFERENCES incidents(id) ON DELETE SET NULL,
  citizen_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200),
  user_description TEXT,
  ai_category VARCHAR(64),
  ai_description TEXT,
  ai_priority VARCHAR(20),
  ai_confidence DOUBLE PRECISION,
  ai_raw_response JSONB,
  capture_source VARCHAR(20) NOT NULL DEFAULT 'camera' CHECK (capture_source IN ('camera', 'upload')),
  image_url TEXT NOT NULL,
  image_sha256 VARCHAR(64),
  image_phash VARCHAR(32),
  image_metadata JSONB,
  authenticity_flags JSONB DEFAULT '[]'::jsonb,
  duplicate_match_type VARCHAR(32) NOT NULL DEFAULT 'none' CHECK (
    duplicate_match_type IN ('none', 'exact_sha256', 'phash_similar', 'phash_review', 'gps_category')
  ),
  duplicate_score DOUBLE PRECISION,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  gps_accuracy_meters DOUBLE PRECISION,
  captured_at TIMESTAMPTZ,
  address TEXT,
  language VARCHAR(10) NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'kn')),
  status VARCHAR(32) NOT NULL DEFAULT 'submitted' CHECK (
    status IN ('draft', 'submitted', 'linked_duplicate', 'flagged_review', 'in_progress', 'resolved', 'rejected')
  ),
  citizen_confirmed BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Audit trail of status / assignment / escalation changes
CREATE TABLE IF NOT EXISTS status_history (
  id BIGSERIAL PRIMARY KEY,
  incident_id UUID REFERENCES incidents(id) ON DELETE CASCADE,
  complaint_id UUID REFERENCES complaints(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  from_status VARCHAR(32),
  to_status VARCHAR(32) NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Notifications for citizens and officers
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  incident_id UUID REFERENCES incidents(id) ON DELETE CASCADE,
  complaint_id UUID REFERENCES complaints(id) ON DELETE CASCADE,
  type VARCHAR(40) NOT NULL,
  title VARCHAR(160) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_incidents_status ON incidents(status);
CREATE INDEX IF NOT EXISTS idx_incidents_department ON incidents(department_id);
CREATE INDEX IF NOT EXISTS idx_incidents_sla_due ON incidents(sla_due_at) WHERE status NOT IN ('resolved', 'rejected');
CREATE INDEX IF NOT EXISTS idx_complaints_citizen ON complaints(citizen_id);
CREATE INDEX IF NOT EXISTS idx_complaints_incident ON complaints(incident_id);
CREATE INDEX IF NOT EXISTS idx_complaints_sha256 ON complaints(image_sha256);
CREATE INDEX IF NOT EXISTS idx_complaints_phash ON complaints(image_phash);
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON notifications(user_id, is_read);
