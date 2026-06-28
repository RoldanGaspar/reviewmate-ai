-- 1. Ensure RLS is active on the storage objects table
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- 2. INSERT Policy: Allow users to upload files only into their own folder
CREATE POLICY "Users can upload their own documents" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
    bucket_id = 'documents' AND
    (storage.foldername(name))[1] = auth.uid()::text
);

-- 3. SELECT Policy: Allow users to download/view their own files
CREATE POLICY "Users can view their own documents" ON storage.objects
FOR SELECT TO authenticated
USING (
    bucket_id = 'documents' AND
    (storage.foldername(name))[1] = auth.uid()::text
);

-- 4. DELETE Policy: Allow users to delete their own files
CREATE POLICY "Users can delete their own documents" ON storage.objects
FOR DELETE TO authenticated
USING (
    bucket_id = 'documents' AND
    (storage.foldername(name))[1] = auth.uid()::text
);

-- 5. UPDATE Policy: Allow users to overwrite their own files
CREATE POLICY "Users can update their own documents" ON storage.objects
FOR UPDATE TO authenticated
USING (
    bucket_id = 'documents' AND
    (storage.foldername(name))[1] = auth.uid()::text
) WITH CHECK (
    bucket_id = 'documents' AND
    (storage.foldername(name))[1] = auth.uid()::text
);
