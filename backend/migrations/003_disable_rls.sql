-- ============================================================
-- Migration 003 – Disable RLS for direct frontend access
-- Run this in Supabase SQL Editor
-- ============================================================

ALTER TABLE users                 DISABLE ROW LEVEL SECURITY;
ALTER TABLE students              DISABLE ROW LEVEL SECURITY;
ALTER TABLE classes               DISABLE ROW LEVEL SECURITY;
ALTER TABLE teacher_assignments   DISABLE ROW LEVEL SECURITY;
ALTER TABLE attendance            DISABLE ROW LEVEL SECURITY;
ALTER TABLE daily_quran_progress  DISABLE ROW LEVEL SECURITY;
ALTER TABLE exams                 DISABLE ROW LEVEL SECURITY;
ALTER TABLE exam_results          DISABLE ROW LEVEL SECURITY;
ALTER TABLE fee_invoices          DISABLE ROW LEVEL SECURITY;
ALTER TABLE fee_items             DISABLE ROW LEVEL SECURITY;
ALTER TABLE payments              DISABLE ROW LEVEL SECURITY;
ALTER TABLE news_posts            DISABLE ROW LEVEL SECURITY;
ALTER TABLE settings              DISABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs            DISABLE ROW LEVEL SECURITY;

-- Allow anon role to read/write all tables
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon;
GRANT USAGE ON SCHEMA public TO anon;
