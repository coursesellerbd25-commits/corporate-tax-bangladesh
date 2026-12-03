CREATE TABLE IF NOT EXISTS public.legal_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  intro TEXT DEFAULT '',
  sections JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_published BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.legal_pages ENABLE ROW LEVEL SECURITY;

-- Public visitors can read published legal pages
CREATE POLICY "Public can read published legal pages"
ON public.legal_pages
FOR SELECT
USING (is_published = true);

-- Admins can manage legal pages
CREATE POLICY "Admins can manage legal pages"
ON public.legal_pages
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

GRANT SELECT ON public.legal_pages TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.legal_pages TO authenticated;

INSERT INTO public.legal_pages (slug, title, intro, sections)
VALUES (
  'privacy',
  'Privacy Policy',
  'How inquiry information is collected, stored, and used on this website.',
  '[
    {
      "heading": "Information we collect",
      "content": "When you submit an inquiry, we may collect your name, email, phone number, contact preferences, client category, service of interest, preferred language, optional preferred date or time, and a short description of your request."
    },
    {
      "heading": "Why we collect it",
      "content": "Only to respond to your inquiry and discuss whether and how we can help."
    },
    {
      "heading": "Storage and access",
      "content": "Inquiry information is stored securely and accessed only by authorized personnel."
    },
    {
      "heading": "Your requests",
      "content": "You may request access to or deletion of your information by contacting the consultant."
    },
    {
      "heading": "Third-party services",
      "content": "This website uses third-party services for hosting, database management, and other operational purposes."
    }
  ]'::jsonb
)
ON CONFLICT (slug) DO NOTHING;