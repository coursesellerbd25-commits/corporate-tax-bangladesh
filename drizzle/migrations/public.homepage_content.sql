
CREATE TABLE IF NOT EXISTS public.homepage_content (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.homepage_content ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view homepage content"
ON public.homepage_content;

DROP POLICY IF EXISTS "Admins can insert homepage content"
ON public.homepage_content;

DROP POLICY IF EXISTS "Admins can update homepage content"
ON public.homepage_content;

CREATE POLICY "Public can view homepage content"
ON public.homepage_content
FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Admins can insert homepage content"
ON public.homepage_content
FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'admin'::public.app_role)
);

CREATE POLICY "Admins can update homepage content"
ON public.homepage_content
FOR UPDATE
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::public.app_role)
)
WITH CHECK (
  public.has_role(auth.uid(), 'admin'::public.app_role)
);

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.homepage_content TO anon, authenticated;
GRANT INSERT, UPDATE ON public.homepage_content TO authenticated;

NOTIFY pgrst, 'reload schema';

-- Create a public bucket for homepage images
INSERT INTO storage.buckets (id, name, public)
VALUES ('homepage-assets', 'homepage-assets', true)
ON CONFLICT (id) DO UPDATE
SET public = true;

-- Anyone can view homepage images
DROP POLICY IF EXISTS "Public can view homepage assets"
ON storage.objects;

CREATE POLICY "Public can view homepage assets"
ON storage.objects
FOR SELECT
TO anon, authenticated
USING (bucket_id = 'homepage-assets');

-- Only admins can upload homepage images
DROP POLICY IF EXISTS "Admins can upload homepage assets"
ON storage.objects;

CREATE POLICY "Admins can upload homepage assets"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'homepage-assets'
  AND public.has_role(auth.uid(), 'admin'::public.app_role)
);