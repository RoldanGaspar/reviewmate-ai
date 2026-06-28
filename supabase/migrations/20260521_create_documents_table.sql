-- Create documents table for storing uploaded document metadata
-- This table stores metadata for documents uploaded to Supabase Storage

-- Step 1: Create the documents table
create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  file_name text not null,
  original_name text not null,
  mime_type text not null,
  file_size bigint not null,
  bucket_name text not null default 'reviewer-documents',
  storage_path text not null,
  extracted_text_length integer,
  is_placeholder_extraction boolean default false,
  linked_reviewer_id uuid references reviewers(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (user_id, storage_path)
);

-- Step 2: Create indexes for better query performance
create index if not exists idx_documents_user_id on documents(user_id);
create index if not exists idx_documents_linked_reviewer_id on documents(linked_reviewer_id);
create index if not exists idx_documents_created_at on documents(created_at desc);

-- Step 3: Create a function to automatically update updated_at timestamp
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Step 4: Create trigger to automatically update updated_at
create trigger update_documents_updated_at
  before update on documents
  for each row
  execute function update_updated_at_column();

-- Step 5: Enable Row Level Security (RLS)
alter table documents enable row level security;

-- Step 6: Create RLS policies
-- Policy 1: Users can insert their own documents
create policy "Users can insert their own documents"
on documents for insert
with check (auth.uid() = user_id);

-- Policy 2: Users can select their own documents
create policy "Users can select their own documents"
on documents for select
using (auth.uid() = user_id);

-- Policy 3: Users can update their own documents
create policy "Users can update their own documents"
on documents for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Policy 4: Users can delete their own documents
create policy "Users can delete their own documents"
on documents for delete
using (auth.uid() = user_id);

-- Notes:
-- - The documents table stores metadata for files uploaded to Supabase Storage
-- - RLS policies ensure users can only access their own documents
-- - The unique constraint on (user_id, storage_path) prevents duplicate uploads
-- - linked_reviewer_id allows linking documents to generated reviewers
-- - extracted_text_length and is_placeholder_extraction track extraction status
