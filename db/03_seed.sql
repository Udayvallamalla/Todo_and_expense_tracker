USE my_practice_app;

INSERT INTO users (full_name, email, password_hash)
VALUES
  ('Test User', 'test@example.com', '$2b$10$Vc5QbnbnCUd2/GyY/lkLsudZkspKci26kSi/ISRCFCAFMOLgMJelW'),
  ('Demo User', 'demo@example.com', '$2b$10$Vc5QbnbnCUd2/GyY/lkLsudZkspKci26kSi/ISRCFCAFMOLgMJelW')
ON DUPLICATE KEY UPDATE
  full_name = VALUES(full_name),
  password_hash = VALUES(password_hash);

INSERT INTO todo_items (user_id, title, is_completed)
SELECT id, 'Finish dashboard integration', 0
FROM users
WHERE email = 'test@example.com'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO todo_items (user_id, title, is_completed)
SELECT id, 'Review MySQL setup', 1
FROM users
WHERE email = 'test@example.com'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO expenses (user_id, title, amount, expense_date)
SELECT id, 'Internet bill', 899.00, CURRENT_DATE
FROM users
WHERE email = 'test@example.com'
ON DUPLICATE KEY UPDATE amount = VALUES(amount);

INSERT INTO expenses (user_id, title, amount, expense_date)
SELECT id, 'Groceries', 1450.00, CURRENT_DATE
FROM users
WHERE email = 'test@example.com'
ON DUPLICATE KEY UPDATE amount = VALUES(amount);
