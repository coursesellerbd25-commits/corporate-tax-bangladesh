
-- ============================================================
-- CORPORATE TAX BANGLADESH
-- TRAINING CMS: CONSOLIDATED DATABASE SETUP
-- ============================================================

-- 1. TRAINING PROGRAMS
CREATE TABLE IF NOT EXISTS public.training_programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  audience TEXT NOT NULL DEFAULT '',
  learning_objectives TEXT[] NOT NULL DEFAULT '{}',
  syllabus TEXT[] NOT NULL DEFAULT '{}',
  instructor TEXT NOT NULL DEFAULT '',
  duration TEXT NOT NULL DEFAULT '',
  fee TEXT NOT NULL DEFAULT '',
  schedule TEXT NOT NULL DEFAULT '',
  certificate TEXT NOT NULL DEFAULT '',
  enrollment_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Add any columns missing from an existing installation.
ALTER TABLE public.training_programs
  ADD COLUMN IF NOT EXISTS audience TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS syllabus TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS instructor TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS certificate TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS enrollment_url TEXT,
  ADD COLUMN IF NOT EXISTS display_order INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS enabled BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Ensure defaults and non-null requirements for migrated columns.
ALTER TABLE public.training_programs
  ALTER COLUMN audience SET DEFAULT '',
  ALTER COLUMN audience SET NOT NULL,
  ALTER COLUMN syllabus SET DEFAULT '{}',
  ALTER COLUMN syllabus SET NOT NULL,
  ALTER COLUMN instructor SET DEFAULT '',
  ALTER COLUMN instructor SET NOT NULL,
  ALTER COLUMN certificate SET DEFAULT '',
  ALTER COLUMN certificate SET NOT NULL,
  ALTER COLUMN display_order SET DEFAULT 0,
  ALTER COLUMN display_order SET NOT NULL,
  ALTER COLUMN enabled SET DEFAULT TRUE,
  ALTER COLUMN enabled SET NOT NULL,
  ALTER COLUMN updated_at SET DEFAULT NOW(),
  ALTER COLUMN updated_at SET NOT NULL;

-- 2. TRAINING MATERIALS
-- Retained for existing records and possible future use.
CREATE TABLE IF NOT EXISTS public.training_materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID REFERENCES public.training_programs(id)
    ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'General',
  file_url TEXT,
  file_name TEXT,
  external_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. TRAINING PAGE SETTINGS
CREATE TABLE IF NOT EXISTS public.training_page_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  student_journey TEXT[] NOT NULL DEFAULT ARRAY[
    'Enquire',
    'Register',
    'Confirm admission',
    'Start learning',
    'Complete course',
    'Certificate (if applicable)'
  ]::TEXT[],
  cta_title TEXT NOT NULL DEFAULT 'Interested in a course?',
  cta_text TEXT NOT NULL DEFAULT
    'Send an enquiry and we will share the next available batch.',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.training_page_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

-- 4. VALIDATION
-- Ensure existing records are compatible before adding constraints.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.training_programs'::regclass
      AND conname = 'training_programs_slug_not_blank'
  ) THEN
    ALTER TABLE public.training_programs
      ADD CONSTRAINT training_programs_slug_not_blank
      CHECK (length(btrim(slug)) > 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.training_programs'::regclass
      AND conname = 'training_programs_display_order_nonnegative'
  ) THEN
    ALTER TABLE public.training_programs
      ADD CONSTRAINT training_programs_display_order_nonnegative
      CHECK (display_order >= 0);
  END IF;
END
$$;

-- Ensure uniqueness even if the table existed before this script.
CREATE UNIQUE INDEX IF NOT EXISTS training_programs_slug_unique_idx
ON public.training_programs (slug);

-- 5. INDEXES
CREATE INDEX IF NOT EXISTS training_programs_display_order_idx
ON public.training_programs (display_order);

CREATE INDEX IF NOT EXISTS training_programs_enabled_idx
ON public.training_programs (enabled);

CREATE INDEX IF NOT EXISTS training_materials_program_id_idx
ON public.training_materials (program_id);

CREATE INDEX IF NOT EXISTS training_materials_display_order_idx
ON public.training_materials (display_order);

-- 6. AUTOMATIC UPDATED_AT
CREATE OR REPLACE FUNCTION public.set_training_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_training_programs_updated_at
ON public.training_programs;

CREATE TRIGGER set_training_programs_updated_at
BEFORE UPDATE ON public.training_programs
FOR EACH ROW
EXECUTE FUNCTION public.set_training_updated_at();

DROP TRIGGER IF EXISTS set_training_materials_updated_at
ON public.training_materials;

CREATE TRIGGER set_training_materials_updated_at
BEFORE UPDATE ON public.training_materials
FOR EACH ROW
EXECUTE FUNCTION public.set_training_updated_at();

DROP TRIGGER IF EXISTS set_training_page_settings_updated_at
ON public.training_page_settings;

CREATE TRIGGER set_training_page_settings_updated_at
BEFORE UPDATE ON public.training_page_settings
FOR EACH ROW
EXECUTE FUNCTION public.set_training_updated_at();

-- 7. SEED TRAINING PROGRAMS
-- Existing courses are preserved.
-- Only missing slugs are inserted.

INSERT INTO public.training_programs
  (
    title,
    slug,
    description,
    audience,
    learning_objectives,
    syllabus,
    display_order,
    enabled
  )
VALUES
  (
    'Professional Taxation Training',
    'professional-taxation',
    'A structured introduction to the Bangladesh income tax framework for practitioners.',
    'Accountants, finance staff and students',
    ARRAY[
      'Understand the structure of income tax law',
      'Classify income heads',
      'Prepare basic computations'
    ],
    ARRAY[
      'Overview of the tax system',
      'Heads of income',
      'Computation of taxable income',
      'Returns and assessment',
      'Practical cases'
    ],
    1,
    TRUE
  ),
  (
    'Income Tax Return Preparation',
    'income-tax-return',
    'Hands-on practice preparing individual income tax returns.',
    'Individuals and junior practitioners',
    ARRAY[
      'Gather the right documents',
      'Complete return forms',
      'Avoid common mistakes'
    ],
    ARRAY[
      'Documents and records',
      'Salary and other income',
      'Investment rebate',
      'Completing the return',
      'Submission'
    ],
    2,
    TRUE
  ),
  (
    'VAT and Compliance Training',
    'vat-compliance',
    'Practical VAT compliance from registration to monthly returns.',
    'Business owners and accounts staff',
    ARRAY[
      'Understand VAT registration',
      'Maintain VAT records',
      'Prepare monthly returns'
    ],
    ARRAY[
      'VAT basics',
      'Registration and BIN',
      'Invoices and registers',
      'Input tax credit',
      'Monthly returns'
    ],
    3,
    TRUE
  ),
  (
    'Accounting Training',
    'accounting',
    'Foundations of bookkeeping and financial statements.',
    'Beginners and small business owners',
    ARRAY[
      'Record transactions',
      'Prepare trial balance',
      'Read financial statements'
    ],
    ARRAY[
      'Accounting principles',
      'Journals and ledgers',
      'Trial balance',
      'Financial statements',
      'Software introduction'
    ],
    4,
    TRUE
  ),
  (
    'Corporate Compliance Training',
    'corporate-compliance',
    'An overview of ongoing compliance for companies.',
    'Company secretaries and managers',
    ARRAY[
      'Know key RJSC filings',
      'Maintain statutory registers',
      'Plan a compliance calendar'
    ],
    ARRAY[
      'Company law overview',
      'Statutory registers',
      'Annual filings',
      'Share changes',
      'Compliance calendar'
    ],
    5,
    TRUE
  ),
  (
    'Business Startup and Registration',
    'business-startup',
    'How to choose a structure and complete key registrations.',
    'Entrepreneurs',
    ARRAY[
      'Compare business structures',
      'Understand registration steps',
      'Plan post-registration compliance'
    ],
    ARRAY[
      'Business structures',
      'Name clearance and RJSC',
      'Trade license, TIN, BIN',
      'Bank account and records'
    ],
    6,
    TRUE
  ),
  (
    'Management and Business Courses',
    'management',
    'Practical business management topics for growing organizations.',
    'Managers and owners',
    ARRAY[
      'Plan and budget',
      'Use financial reports for decisions'
    ],
    ARRAY[
      'Planning and budgeting',
      'Reading financial reports',
      'Internal controls'
    ],
    7,
    TRUE
  ),
  (
    'Practical Tax Software and Online Return Training',
    'tax-software',
    'Practical walkthrough of online tax and VAT systems.',
    'Individuals and practitioners',
    ARRAY[
      'Navigate online systems',
      'Submit returns online',
      'Keep digital records'
    ],
    ARRAY[
      'Account setup',
      'Online return walkthrough',
      'Online VAT system',
      'Common errors'
    ],
    8,
    TRUE
  )
ON CONFLICT (slug) DO NOTHING;

-- 8. ENABLE ROW LEVEL SECURITY
ALTER TABLE public.training_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.training_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.training_page_settings ENABLE ROW LEVEL SECURITY;

-- 9. PUBLIC READ POLICIES
DROP POLICY IF EXISTS
  "Public can view published training programs"
ON public.training_programs;

CREATE POLICY "Public can view published training programs"
ON public.training_programs
FOR SELECT
TO anon, authenticated
USING (enabled = TRUE);

DROP POLICY IF EXISTS
  "Public can view published training materials"
ON public.training_materials;

CREATE POLICY "Public can view published training materials"
ON public.training_materials
FOR SELECT
TO anon, authenticated
USING (enabled = TRUE);

DROP POLICY IF EXISTS
  "Public can view training page settings"
ON public.training_page_settings;

CREATE POLICY "Public can view training page settings"
ON public.training_page_settings
FOR SELECT
TO anon, authenticated
USING (id = 1);

-- 10. ADMIN MANAGEMENT POLICIES
DROP POLICY IF EXISTS
  "Admins can manage training programs"
ON public.training_programs;

CREATE POLICY "Admins can manage training programs"
ON public.training_programs
FOR ALL
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::public.app_role)
)
WITH CHECK (
  public.has_role(auth.uid(), 'admin'::public.app_role)
);

DROP POLICY IF EXISTS
  "Admins can manage training materials"
ON public.training_materials;

CREATE POLICY "Admins can manage training materials"
ON public.training_materials
FOR ALL
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::public.app_role)
)
WITH CHECK (
  public.has_role(auth.uid(), 'admin'::public.app_role)
);

DROP POLICY IF EXISTS
  "Admins can manage training page settings"
ON public.training_page_settings;

CREATE POLICY "Admins can manage training page settings"
ON public.training_page_settings
FOR ALL
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::public.app_role)
)
WITH CHECK (
  public.has_role(auth.uid(), 'admin'::public.app_role)
);

-- 11. STORAGE BUCKET
-- Retained for existing training material files.
INSERT INTO storage.buckets (
  id,
  name,
  public,
  file_size_limit
)
VALUES (
  'training-materials',
  'training-materials',
  TRUE,
  10485760
)
ON CONFLICT (id)
DO UPDATE SET
  public = TRUE,
  file_size_limit = 10485760;

-- 12. STORAGE POLICIES
DROP POLICY IF EXISTS
  "Public can read training material files"
ON storage.objects;

CREATE POLICY "Public can read training material files"
ON storage.objects
FOR SELECT
TO anon, authenticated
USING (
  bucket_id = 'training-materials'
);

DROP POLICY IF EXISTS
  "Admins can upload training material files"
ON storage.objects;

CREATE POLICY "Admins can upload training material files"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'training-materials'
  AND public.has_role(auth.uid(), 'admin'::public.app_role)
);

DROP POLICY IF EXISTS
  "Admins can update training material files"
ON storage.objects;

CREATE POLICY "Admins can update training material files"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'training-materials'
  AND public.has_role(auth.uid(), 'admin'::public.app_role)
)
WITH CHECK (
  bucket_id = 'training-materials'
  AND public.has_role(auth.uid(), 'admin'::public.app_role)
);

DROP POLICY IF EXISTS
  "Admins can delete training material files"
ON storage.objects;

CREATE POLICY "Admins can delete training material files"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'training-materials'
  AND public.has_role(auth.uid(), 'admin'::public.app_role)
);

-- ============================================================
-- END OF TRAINING CMS SETUP
-- ============================================================
