USE my_practice_app;

-- Get a user by email
SELECT id, full_name, email, password_hash, is_active
FROM users
WHERE email = 'test@example.com';

-- Active OTPs for a user
SELECT pro.*
FROM password_reset_otps AS pro
INNER JOIN users AS u ON u.id = pro.user_id
WHERE u.email = 'test@example.com'
  AND pro.is_used = 0
  AND pro.expires_at > NOW()
ORDER BY pro.created_at DESC;

-- User dashboard todos
SELECT id, title, is_completed, created_at, updated_at
FROM todo_items
WHERE user_id = 1
ORDER BY created_at DESC;

-- User dashboard expenses
SELECT id, title, amount, expense_date, created_at
FROM expenses
WHERE user_id = 1
ORDER BY expense_date DESC, created_at DESC;

-- Monthly expense summary
SELECT
  user_id,
  DATE_FORMAT(expense_date, '%Y-%m') AS expense_month,
  SUM(amount) AS total_amount
FROM expenses
GROUP BY user_id, DATE_FORMAT(expense_date, '%Y-%m')
ORDER BY expense_month DESC;
