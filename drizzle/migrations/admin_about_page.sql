
-- Add the fields required by the public About page
ALTER TABLE public.site_settings
ADD COLUMN IF NOT EXISTS consultant_photo_url TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS about_eyebrow TEXT DEFAULT 'About',
ADD COLUMN IF NOT EXISTS about_intro TEXT DEFAULT 'A tax practitioner and VAT consultant serving individuals and businesses in Bangladesh.',
ADD COLUMN IF NOT EXISTS credentials TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS professional_experience TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS specializations TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS professional_approach TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS affiliations TEXT[] DEFAULT '{}';

-- Ensure the default settings row exists
INSERT INTO public.site_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

-- Refresh Supabase API schema cache
NOTIFY pgrst, 'reload schema';
