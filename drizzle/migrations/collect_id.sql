SELECT
  id AS user_id,
  email
FROM auth.users
WHERE lower(email) = lower('MAIN_ADMIN_EMAIL_ID');