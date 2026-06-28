-- ==============================================================================
-- documents table migration
-- Tracks metadata for files uploaded to Supabase Storage (documents bucket).
-- Run this in the Supabase SQL Editor.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.documents (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    original_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    bucket_name TEXT NOT NULL DEFAULT 'documents',
    storage_path TEXT NOT NULL,
    extracted_text_length INTEGER,
    is_placeholder_extraction BOOLEAN DEFAULT false NOT NULL,
    linked_reviewer_id UUID REFERENCES public.reviewers(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_documents_user_id ON public.documents(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_linked_reviewer_id ON public.documents(linked_reviewer_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_documents_storage_path ON public.documents(storage_path);

-- RLS
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own documents" ON public.documents
FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
