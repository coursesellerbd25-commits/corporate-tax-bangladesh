
CREATE TABLE IF NOT EXISTS public.business_solutions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    short_description TEXT DEFAULT '',
    full_description TEXT DEFAULT '',
    who_needs TEXT[] DEFAULT '{}',
    help_with TEXT[] DEFAULT '{}',
    documents TEXT[] DEFAULT '{}',
    display_order INTEGER DEFAULT 0,
    enabled BOOLEAN DEFAULT TRUE,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.business_solutions ENABLE ROW LEVEL SECURITY;

-- Public visitors can see published business solutions
CREATE POLICY "Public can view enabled business solutions"
ON public.business_solutions
FOR SELECT
TO anon, authenticated
USING (
    enabled = TRUE
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
);

-- Administrators can create business solutions
CREATE POLICY "Admins can insert business solutions"
ON public.business_solutions
FOR INSERT
TO authenticated
WITH CHECK (
    public.has_role(auth.uid(), 'admin'::public.app_role)
);

-- Administrators can update business solutions
CREATE POLICY "Admins can update business solutions"
ON public.business_solutions
FOR UPDATE
TO authenticated
USING (
    public.has_role(auth.uid(), 'admin'::public.app_role)
)
WITH CHECK (
    public.has_role(auth.uid(), 'admin'::public.app_role)
);

-- Administrators can delete business solutions
CREATE POLICY "Admins can delete business solutions"
ON public.business_solutions
FOR DELETE
TO authenticated
USING (
    public.has_role(auth.uid(), 'admin'::public.app_role)
);

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.business_solutions TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.business_solutions TO authenticated;

NOTIFY pgrst, 'reload schema';

-- Corporate Tax Bangladesh: Business Solutions page CMS migration
-- Run after the existing public.business_solutions table and app_role/has_role setup exist.

ALTER TABLE public.business_solutions
  ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'business-registration',
  ADD COLUMN IF NOT EXISTS items TEXT[] NOT NULL DEFAULT '{}';

-- Keep the older columns (short_description, full_description, who_needs,
-- help_with, documents) so existing data and older code are not destroyed.

CREATE TABLE IF NOT EXISTS public.business_solutions_page_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  eyebrow TEXT NOT NULL DEFAULT 'Business Solutions',
  page_title TEXT NOT NULL DEFAULT 'Support for every stage of your business',
  page_description TEXT NOT NULL DEFAULT 'Whether you are starting out, growing, or entering Bangladesh as a foreign investor.',
  cta_title TEXT NOT NULL DEFAULT 'Need clarity on your tax or compliance requirements?',
  cta_text TEXT NOT NULL DEFAULT 'Tell us what you need help with and request a consultation.',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.business_solutions_page_settings
  (id, eyebrow, page_title, page_description, cta_title, cta_text)
VALUES
  (1, 'Business Solutions', 'Support for every stage of your business',
   'Whether you are starting out, growing, or entering Bangladesh as a foreign investor.',
   'Need clarity on your tax or compliance requirements?',
   'Tell us what you need help with and request a consultation.')
ON CONFLICT (id) DO NOTHING;

-- Seed the four cards currently displayed on the public Business Solutions page.
-- Existing records with these slugs are updated to the current public-page content.
INSERT INTO public.business_solutions
  (title, slug, category, items, display_order, enabled, updated_at)
VALUES
  ('Startup Business Solutions', 'startup-business-solutions', 'business-registration',
   ARRAY['Business structure guidance','Company registration assistance','TIN and BIN registration','Trade license','Accounting setup','Tax compliance guidance','Business documentation'], 1, TRUE, NOW()),
  ('Small Business Solutions', 'small-business-solutions', 'accounting',
   ARRAY['Bookkeeping','VAT compliance','Tax return preparation','Payroll support','Financial statements','Accounting consultancy'], 2, TRUE, NOW()),
  ('Corporate Solutions', 'corporate-solutions', 'regulatory-licenses',
   ARRAY['Corporate tax','VAT compliance','Audit preparation','Corporate documentation','RJSC filing assistance','Ongoing compliance support'], 3, TRUE, NOW()),
  ('Foreign Investor Solutions', 'foreign-investor-solutions', 'foreign-investment',
   ARRAY['Foreign company formation','FDI guidance','BIDA-related assistance','Work permit guidance','Local tax and VAT compliance'], 4, TRUE, NOW())
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  items = EXCLUDED.items,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

ALTER TABLE public.business_solutions_page_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view business solutions page settings" ON public.business_solutions_page_settings;
CREATE POLICY "Public can view business solutions page settings"
ON public.business_solutions_page_settings
FOR SELECT TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Admins can manage business solutions page settings" ON public.business_solutions_page_settings;
CREATE POLICY "Admins can manage business solutions page settings"
ON public.business_solutions_page_settings
FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

GRANT SELECT ON public.business_solutions_page_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.business_solutions_page_settings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.business_solutions TO authenticated;
GRANT SELECT ON public.business_solutions TO anon;

NOTIFY pgrst, 'reload schema';
