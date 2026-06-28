-- ============================================================================
-- Migration: Create reviewers table
-- Phase 23: Supabase Database Tables for Saved Reviewers
-- Created: 2026-05-20
-- ============================================================================

-- ─── Table ──────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.reviewers (
  id          uuid            PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid            NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title       text            NOT NULL,
  subject     text,
  summary     text,
  content     jsonb           NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz     NOT NULL DEFAULT now(),
  updated_at  timestamptz     NOT NULL DEFAULT now()
);

-- Index for fast lookups by owner
CREATE INDEX IF NOT EXISTS idx_reviewers_user_id ON public.reviewers(user_id);

-- Index for ordering by most recent
CREATE INDEX IF NOT EXISTS idx_reviewers_created_at ON public.reviewers(created_at DESC);

-- ─── Row Level Security ─────────────────────────────────────────────────────────

ALTER TABLE public.reviewers ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only SELECT their own reviewers
CREATE POLICY "Users can select own reviewers"
  ON public.reviewers
  FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can only INSERT reviewers for themselves
CREATE POLICY "Users can insert own reviewers"
  ON public.reviewers
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can only UPDATE their own reviewers
CREATE POLICY "Users can update own reviewers"
  ON public.reviewers
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can only DELETE their own reviewers
CREATE POLICY "Users can delete own reviewers"
  ON public.reviewers
  FOR DELETE
  USING (auth.uid() = user_id);

-- ─── Auto-update updated_at trigger ─────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Only create the trigger if it doesn't already exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'set_reviewers_updated_at'
  ) THEN
    CREATE TRIGGER set_reviewers_updated_at
      BEFORE UPDATE ON public.reviewers
      FOR EACH ROW
      EXECUTE FUNCTION public.handle_updated_at();
  END IF;
END;
$$;

-- ─── Grant access to authenticated users via Supabase default role ──────────────

GRANT ALL ON public.reviewers TO authenticated;
GRANT ALL ON public.reviewers TO service_role;
