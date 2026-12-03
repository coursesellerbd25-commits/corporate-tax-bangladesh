ALTER TABLE public.site_settings
  ALTER COLUMN credentials TYPE text
  USING array_to_string(credentials, E'\n');

ALTER TABLE public.site_settings
  ALTER COLUMN specializations TYPE text
  USING array_to_string(specializations, E'\n');

ALTER TABLE public.site_settings
  ALTER COLUMN affiliations TYPE text
  USING array_to_string(affiliations, E'\n');