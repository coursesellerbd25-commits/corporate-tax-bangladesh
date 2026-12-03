INSERT INTO storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
VALUES (
  'site-images',
  'site-images',
  true,
  5242880,
  ARRAY['image/png']
)
ON CONFLICT (id)
DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/png'];

-- Remove the previous upload policy
DROP POLICY IF EXISTS
"Authenticated users can upload site images"
ON storage.objects;

-- Allow only admin users to upload PNG images
CREATE POLICY "Admins can upload site images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'site-images'
  AND public.has_role(
    auth.uid(),
    'admin'::public.app_role
  )
);