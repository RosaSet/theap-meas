-- ============================================================================
-- ធៀបមាស (Theap Meas) — Supabase Setup SQL
-- Copy & Paste ទាំងអស់នេះចូល Supabase -> SQL Editor -> ចុច Run!
-- ============================================================================

CREATE TABLE IF NOT EXISTS invitations (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shortlinks (
  code TEXT PRIMARY KEY,
  invite_id TEXT NOT NULL,
  guest_name TEXT DEFAULT '',
  seats INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create public storage bucket for Pre-Wedding photos, KHQR & MP3 music
INSERT INTO storage.buckets (id, name, public)
VALUES ('uploads', 'uploads', true)
ON CONFLICT (id) DO NOTHING;
