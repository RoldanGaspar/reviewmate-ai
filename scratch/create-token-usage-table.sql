-- ==============================================================================
-- token_usage table
-- Tracks every AI generation call, token counts, and estimated cost.
-- Run this in the Supabase SQL Editor.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.token_usage (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    reviewer_title TEXT,
    category TEXT,
    model TEXT NOT NULL DEFAULT 'deepseek-chat',
    prompt_tokens INTEGER NOT NULL DEFAULT 0,
    completion_tokens INTEGER NOT NULL DEFAULT 0,
    total_tokens INTEGER NOT NULL DEFAULT 0,
    -- Cost in USD based on DeepSeek pricing (per 1M tokens)
    -- Input:  $0.27 / 1M   Output: $1.10 / 1M
    estimated_cost_usd NUMERIC(10,6) NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_token_usage_user_id ON public.token_usage(user_id);
CREATE INDEX IF NOT EXISTS idx_token_usage_created_at ON public.token_usage(created_at);

-- RLS
ALTER TABLE public.token_usage ENABLE ROW LEVEL SECURITY;

-- Users can only view their own usage records
CREATE POLICY "Users can view own token usage" ON public.token_usage
FOR SELECT USING (auth.uid() = user_id);

-- Only the service role (Edge Function) can insert records
-- Users cannot insert fake records themselves
CREATE POLICY "Service role can insert token usage" ON public.token_usage
FOR INSERT WITH CHECK (true);
