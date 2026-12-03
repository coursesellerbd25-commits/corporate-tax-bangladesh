-- Allow authenticated admins to upload their own avatar
CREATE POLICY "Admins can upload their own avatar"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'admin-avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow authenticated admins to update their own avatar
CREATE POLICY "Admins can update their own avatar"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'admin-avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'admin-avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow authenticated admins to delete their own avatar
CREATE POLICY "Admins can delete their own avatar"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'admin-avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Remove old policies if they exist
DROP POLICY IF EXISTS "Admins can upload their own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update their own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete their own avatar" ON storage.objects;

-- Allow authenticated users to upload only inside their own folder
CREATE POLICY "Admins can upload their own avatar"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'admin-avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow them to update their own avatar
CREATE POLICY "Admins can update their own avatar"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'admin-avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'admin-avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow them to delete their own avatar
CREATE POLICY "Admins can delete their own avatar"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'admin-avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Authenticated users can view admin avatars"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'admin-avatars'
);