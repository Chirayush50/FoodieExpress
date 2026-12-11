
-- STEP 12.23.11: VERIFY CUSTOMER PROFILE DATA

-- SELECT
--     user_id,
--     name,
--     email,
--     phone,
--     address,
--     role,
--     created_at
-- FROM users
-- ORDER BY user_id DESC;


-- USE foodieexpress;

-- SELECT user_id, name, email, role
-- FROM users
-- ORDER BY user_id DESC;


-- UPDATE users
-- SET role = 'admin'
-- WHERE user_id = 6
-- AND email = 'admin@foodieexpress.com';

SELECT user_id, name, email, role
FROM users
WHERE user_id = 6;