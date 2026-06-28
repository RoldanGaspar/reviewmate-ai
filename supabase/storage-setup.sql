-- Supabase Storage Setup for Reviewer Documents
-- Bucket: reviewer-documents
-- Purpose: Store uploaded study documents (PDF, Word, PowerPoint, Text, Markdown)

-- Step 1: Create the storage bucket
-- Run this in the Supabase SQL Editor or via Supabase CLI
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'reviewer-documents',
  'reviewer-documents',
  false, -- Private bucket (access via signed URLs)
  10485760, -- 10 MB file size limit
  ARRAY[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword',
    'text/plain',
    'text/markdown',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-powerpoint'
  ]
) on conflict (id) do nothing;

-- Step 2: Create Row Level Security (RLS) policies
-- Policy 1: Allow authenticated users to upload files to their own folder
create policy "Users can upload documents to their own folder"
on storage.objects for insert
with check (
  bucket_id = 'reviewer-documents'
  and auth.role() = 'authenticated'
  and (storage.foldername(name))[1] = auth.uid()
);

-- Policy 2: Allow authenticated users to read their own files
create policy "Users can read their own documents"
on storage.objects for select
using (
  bucket_id = 'reviewer-documents'
  and auth.role() = 'authenticated'
  and (storage.foldername(name))[1] = auth.uid()
);

-- Policy 3: Allow authenticated users to delete their own files
create policy "Users can delete their own documents"
on storage.objects for delete
using (
  bucket_id = 'reviewer-documents'
  and auth.role() = 'authenticated'
  and (storage.foldername(name))[1] = auth.uid()
);

-- Step 3: Create a function to generate signed URLs (optional, for future use)
-- This function can be called via a Supabase Edge Function to generate time-limited access URLs
-- create or replace function get_document_signed_url(object_path text, expires_in integer default 3600)
-- returns text
-- language sql
-- security definer
-- as $$
--   select storage.get_signed_url('reviewer-documents', object_path, expires_in);
-- $$;

-- Notes:
-- - File path pattern: userId/timestamp-clean-filename.ext
-- - Example: user-123/1716307200-study-notes.pdf
-- - The bucket is private, so files are accessed via signed URLs or through the app with authenticated session
-- - RLS policies ensure users can only access files in their own userId folder
