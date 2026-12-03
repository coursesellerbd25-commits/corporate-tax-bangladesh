-- Corporate Tax Bangladesh: Resources CMS migration
-- Run this in the Supabase SQL Editor as a project owner.
-- Keeps the existing public.resources table and existing resource records.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1) Categories managed independently from articles/resources.
CREATE TABLE IF NOT EXISTS public.resource_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed the categories currently displayed by the public Resources page.
INSERT INTO public.resource_categories (name, display_order)
VALUES
  ('Income Tax Guides', 1),
  ('Corporate Tax Guides', 2),
  ('VAT Guides', 3),
  ('TIN and BIN Guides', 4),
  ('Business Registration Guides', 5),
  ('RJSC and Company Law', 6),
  ('Foreign Investment', 7),
  ('Accounting and Bookkeeping', 8),
  ('Regulatory Compliance', 9),
  ('Tax Updates and News', 10)
ON CONFLICT (name) DO NOTHING;

-- Preserve any legacy categories already used by existing resources.
INSERT INTO public.resource_categories (name, display_order)
SELECT DISTINCT NULLIF(BTRIM(category), ''), 100
FROM public.resources
WHERE NULLIF(BTRIM(category), '') IS NOT NULL
ON CONFLICT (name) DO NOTHING;

-- 2) Extend the existing resources table for external resources.
-- Each item may have an external URL, an uploaded document, or both.
ALTER TABLE public.resources
  ADD COLUMN IF NOT EXISTS category_id UUID,
  ADD COLUMN IF NOT EXISTS last_verified_at DATE,
  ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ;

-- Link existing rows to the newly-created category records.
UPDATE public.resources AS r
SET category_id = c.id
FROM public.resource_categories AS c
WHERE r.category_id IS NULL
  AND BTRIM(r.category) = c.name;

-- New records use category_id as the relationship. Keep legacy category text
-- populated for compatibility with any older code that still reads it.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'resources_category_id_fkey'
  ) THEN
    ALTER TABLE public.resources
      ADD CONSTRAINT resources_category_id_fkey
      FOREIGN KEY (category_id)
      REFERENCES public.resource_categories(id)
      ON DELETE RESTRICT;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS resources_category_id_idx
  ON public.resources(category_id);
CREATE INDEX IF NOT EXISTS resources_published_order_idx
  ON public.resources(enabled, display_order, created_at DESC);

-- 3) Editable Official Source card. A singleton row is enforced by id = 1.
CREATE TABLE IF NOT EXISTS public.resource_page_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  source_title TEXT NOT NULL DEFAULT 'Official source',
  source_description TEXT NOT NULL DEFAULT 'For current rates, deadlines, and official notices, always refer to the National Board of Revenue.',
  source_link_label TEXT NOT NULL DEFAULT 'National Board of Revenue (nbr.gov.bd)',
  source_url TEXT NOT NULL DEFAULT 'https://nbr.gov.bd/',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.resource_page_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

-- 4) RLS: public visitors can read enabled categories, published resources,
-- and the public source-card settings. Only admins can mutate CMS data.
ALTER TABLE public.resource_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resource_page_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view enabled resource categories" ON public.resource_categories;
CREATE POLICY "Public can view enabled resource categories"
ON public.resource_categories FOR SELECT TO anon, authenticated
USING (enabled = TRUE);

DROP POLICY IF EXISTS "Admins can manage resource categories" ON public.resource_categories;
CREATE POLICY "Admins can manage resource categories"
ON public.resource_categories FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

-- Replace the previous broad enabled-only policy with the new published rule.
DROP POLICY IF EXISTS "Public can view published resources" ON public.resources;
DROP POLICY IF EXISTS "Public can view enabled resources" ON public.resources;
CREATE POLICY "Public can view published resources"
ON public.resources FOR SELECT TO anon, authenticated
USING (enabled = TRUE);

DROP POLICY IF EXISTS "Admins can manage resources" ON public.resources;
CREATE POLICY "Admins can manage resources"
ON public.resources FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "Public can view resource page settings" ON public.resource_page_settings;
CREATE POLICY "Public can view resource page settings"
ON public.resource_page_settings FOR SELECT TO anon, authenticated
USING (id = 1);

DROP POLICY IF EXISTS "Admins can manage resource page settings" ON public.resource_page_settings;
CREATE POLICY "Admins can manage resource page settings"
ON public.resource_page_settings FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

-- 5) Storage bucket for optional downloadable files.
-- If the bucket already exists, this updates its public/file-size/MIME settings.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'tax-resources',
  'tax-resources',
  TRUE,
  10485760,
  ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public can read tax resource files" ON storage.objects;
CREATE POLICY "Public can read tax resource files"
ON storage.objects FOR SELECT TO anon, authenticated
USING (bucket_id = 'tax-resources');

DROP POLICY IF EXISTS "Admins can upload tax resource files" ON storage.objects;
CREATE POLICY "Admins can upload tax resource files"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'tax-resources'
  AND public.has_role(auth.uid(), 'admin'::public.app_role)
);

DROP POLICY IF EXISTS "Admins can update tax resource files" ON storage.objects;
CREATE POLICY "Admins can update tax resource files"
ON storage.objects FOR UPDATE TO authenticated
USING (
  bucket_id = 'tax-resources'
  AND public.has_role(auth.uid(), 'admin'::public.app_role)
)
WITH CHECK (
  bucket_id = 'tax-resources'
  AND public.has_role(auth.uid(), 'admin'::public.app_role)
);

DROP POLICY IF EXISTS "Admins can delete tax resource files" ON storage.objects;
CREATE POLICY "Admins can delete tax resource files"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'tax-resources'
  AND public.has_role(auth.uid(), 'admin'::public.app_role)
);
