INSERT INTO public.user_roles (user_id, role)
VALUES (
  'PASTE_MAIN_ADMIN-S_EMAIL_ID_NO'::uuid,
  'main_admin'::public.app_role
)
ON CONFLICT (user_id, role) DO NOTHING;