
-- =====================================================
-- CORPORATE TAX BANGLADESH
-- FAQ CONTENT MANAGEMENT SYSTEM
-- =====================================================

-- 1. CREATE FAQ TABLE
CREATE TABLE IF NOT EXISTS public.faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  question TEXT NOT NULL,
  answer TEXT NOT NULL,

  category TEXT NOT NULL DEFAULT 'Individual Tax',

  display_order INTEGER NOT NULL DEFAULT 0,

  enabled BOOLEAN NOT NULL DEFAULT TRUE,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 2. CREATE INDEXES
CREATE INDEX IF NOT EXISTS faqs_display_order_idx
ON public.faqs (category, display_order);

CREATE INDEX IF NOT EXISTS faqs_enabled_idx
ON public.faqs (enabled);

CREATE INDEX IF NOT EXISTS faqs_category_idx
ON public.faqs (category);


-- 3. ENABLE ROW LEVEL SECURITY
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;


-- 4. REMOVE OLD FAQ POLICIES
DROP POLICY IF EXISTS "Public can view published FAQs"
ON public.faqs;

DROP POLICY IF EXISTS "Admins can view all FAQs"
ON public.faqs;

DROP POLICY IF EXISTS "Admins can insert FAQs"
ON public.faqs;

DROP POLICY IF EXISTS "Admins can update FAQs"
ON public.faqs;

DROP POLICY IF EXISTS "Admins can delete FAQs"
ON public.faqs;


-- 5. PUBLIC ACCESS
-- Visitors can only read published FAQs.
CREATE POLICY "Public can view published FAQs"
ON public.faqs
FOR SELECT
TO anon, authenticated
USING (
  enabled = TRUE
);


-- 6. ADMIN ACCESS
-- Admins can read all FAQs, including hidden ones.
CREATE POLICY "Admins can view all FAQs"
ON public.faqs
FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::public.app_role)
);


-- Only admins can insert FAQs.
CREATE POLICY "Admins can insert FAQs"
ON public.faqs
FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'admin'::public.app_role)
);


-- Only admins can update FAQs.
CREATE POLICY "Admins can update FAQs"
ON public.faqs
FOR UPDATE
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::public.app_role)
)
WITH CHECK (
  public.has_role(auth.uid(), 'admin'::public.app_role)
);


-- Only admins can delete FAQs.
CREATE POLICY "Admins can delete FAQs"
ON public.faqs
FOR DELETE
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::public.app_role)
);


-- 7. TABLE PERMISSIONS
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT
ON public.faqs
TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE
ON public.faqs
TO authenticated;


-- 8. REFRESH SUPABASE API SCHEMA
NOTIFY pgrst, 'reload schema';


-- Create a separate table for FAQ categories
CREATE TABLE IF NOT EXISTS public.faq_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Insert the existing default categories
INSERT INTO public.faq_categories (name)
VALUES
  ('Individual Tax'),
  ('Corporate Tax'),
  ('VAT'),
  ('Business Registration'),
  ('Foreign Investors'),
  ('Training')
ON CONFLICT (name) DO NOTHING;

-- Also import any categories already used in the FAQs table
INSERT INTO public.faq_categories (name)
SELECT DISTINCT TRIM(category)
FROM public.faqs
WHERE category IS NOT NULL
  AND TRIM(category) <> ''
ON CONFLICT (name) DO NOTHING;

-- Enable Row Level Security
ALTER TABLE public.faq_categories ENABLE ROW LEVEL SECURITY;

-- Public users can read categories
DROP POLICY IF EXISTS "Public can view FAQ categories"
ON public.faq_categories;

CREATE POLICY "Public can view FAQ categories"
ON public.faq_categories
FOR SELECT
TO anon, authenticated
USING (true);

-- Only admins can add categories
DROP POLICY IF EXISTS "Admins can insert FAQ categories"
ON public.faq_categories;

CREATE POLICY "Admins can insert FAQ categories"
ON public.faq_categories
FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'admin'::public.app_role)
);

-- Only admins can rename categories
DROP POLICY IF EXISTS "Admins can update FAQ categories"
ON public.faq_categories;

CREATE POLICY "Admins can update FAQ categories"
ON public.faq_categories
FOR UPDATE
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::public.app_role)
)
WITH CHECK (
  public.has_role(auth.uid(), 'admin'::public.app_role)
);

-- Only admins can delete categories
DROP POLICY IF EXISTS "Admins can delete FAQ categories"
ON public.faq_categories;

CREATE POLICY "Admins can delete FAQ categories"
ON public.faq_categories
FOR DELETE
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::public.app_role)
);

-- Permissions
GRANT SELECT ON public.faq_categories TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.faq_categories TO authenticated;

NOTIFY pgrst, 'reload schema';


-- =====================================================
-- SETUP COMPLETE
-- =====================================================
