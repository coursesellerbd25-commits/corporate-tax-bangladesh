CREATE TABLE IF NOT EXISTS public.resource_page_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  source_title TEXT NOT NULL DEFAULT 'Official source',
  source_description TEXT NOT NULL DEFAULT
    'For current rates, deadlines, and official notices, always refer to the National Board of Revenue.',
  source_link_label TEXT NOT NULL DEFAULT
    'National Board of Revenue (nbr.gov.bd)',
  source_url TEXT NOT NULL DEFAULT 'https://nbr.gov.bd/',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);