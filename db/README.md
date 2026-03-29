# Database Setup

These scripts are written for MySQL 8.x and match the current app structure:

- `users`
- `password_reset_otps`
- `todo_items`
- `expenses`

## Files

- `01_create_database.sql`: creates the database
- `02_schema.sql`: creates all tables, keys, and foreign keys
- `03_seed.sql`: inserts sample data
- `04_useful_queries.sql`: common test queries

## Recommended Run Order

1. Run `01_create_database.sql`
2. Run `02_schema.sql`
3. Run `03_seed.sql`
4. Use `04_useful_queries.sql` for testing

## Notes

- Replace the sample `password_hash` values with real bcrypt hashes before using login with a backend.
- `password_reset_otps` is included because your current `server.js` already supports forgot-password OTP flows.
- `todo_items` and `expenses` support the dashboard you added in the frontend.

## Suggested Next Backend Step

Once you are ready, connect `server.js` to MySQL and replace:

- in-memory OTP storage
- frontend-only login
- local dashboard state

with real database queries.
