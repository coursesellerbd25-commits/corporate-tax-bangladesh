INSERT INTO public.legal_pages (
  slug,
  title,
  intro,
  sections,
  is_published
)
VALUES (
  'disclaimer',
  'Disclaimer',
  'Important information about the general nature of content on the Corporate Tax Bangladesh website.',
  '[
    {
      "id": "disclaimer-general",
      "heading": "General Information",
      "content": "Information on this website is general and educational. It is not individualized tax, legal or financial advice."
    },
    {
      "id": "disclaimer-tax-rules",
      "heading": "Tax Rules and Regulations",
      "content": "Tax rates, thresholds, deadlines and procedures in Bangladesh may change through the Finance Act, NBR orders and other regulations. Verify the rules for the applicable financial year before acting."
    },
    {
      "id": "disclaimer-professional-services",
      "heading": "Professional Services and Legal Representation",
      "content": "Corporate Tax Bangladesh is not a law firm. Services involving litigation, intellectual property or immigration are limited to consultancy and documentation support; legal representation is provided only by licensed practitioners."
    },
    {
      "id": "disclaimer-client-relationship",
      "heading": "Consultation and Service Outcomes",
      "content": "Submitting an enquiry does not create a professional-client relationship. Timelines for registrations and approvals depend on the relevant authorities and are not guaranteed."
    }
  ]'::jsonb,
  true
)
ON CONFLICT (slug) DO NOTHING;
