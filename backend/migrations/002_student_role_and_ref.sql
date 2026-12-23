-- ============================================================
-- Migration 002 – Add 'student' to user_role enum
--                  Add student_ref_id column to users
-- Run this ONLY if you already applied 001_initial_schema.sql
-- ============================================================

-- Step 1: Add 'student' to the enum (PostgreSQL only)
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'student';

-- Step 2: Add student_ref_id column if not exists
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS student_ref_id UUID;

-- Step 3: Add FK constraint (runs only if column was just added)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'fk_users_student_ref'
  ) THEN
    ALTER TABLE users
      ADD CONSTRAINT fk_users_student_ref
      FOREIGN KEY (student_ref_id) REFERENCES students(id) ON DELETE SET NULL;
  END IF;
END $$;
