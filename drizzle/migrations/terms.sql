INSERT INTO public.legal_pages (
  slug,
  title,
  intro,
  sections,
  is_published
)
VALUES (
  'terms',
  'Terms of Use',
  'Terms governing use of this website and its general educational content.',
  '[
    {
      "id": "terms-general-information",
      "heading": "General information only",
      "content": "Content on this website is general and educational. It is not individualized tax or legal advice, and tax rules may change. Always verify current requirements with the National Board of Revenue."
    },
    {
      "id": "terms-service",
      "heading": "No guarantee of service",
      "content": "Submitting a consultation request does not create a professional-client relationship and does not guarantee that a service will be provided."
    },
    {
      "id": "terms-outcomes",
      "heading": "No guaranteed outcomes",
      "content": "No specific tax outcome, saving, refund, or approval is promised."
    }
  ]'::jsonb,
  true
)
ON CONFLICT (slug) DO NOTHING;