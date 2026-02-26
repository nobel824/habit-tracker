-- Seed data for development
-- This creates a test user with 3 habits and 30 days of check-in data

-- Note: In actual development, you'll need to create the user via Supabase Auth first
-- This is a template for reference

-- Example user ID (replace with actual auth.users ID after signup)
-- INSERT INTO profiles (id, email) VALUES
--   ('00000000-0000-0000-0000-000000000001', 'test@example.com');

-- Example habits
-- INSERT INTO habits (id, user_id, title, frequency, start_date) VALUES
--   ('habit-1', '00000000-0000-0000-0000-000000000001', '英単語10個', 'daily', current_date - interval '30 days'),
--   ('habit-2', '00000000-0000-0000-0000-000000000001', '運動30分', 'daily', current_date - interval '30 days'),
--   ('habit-3', '00000000-0000-0000-0000-000000000001', '読書', 'weekly:3', current_date - interval '30 days');

-- Example check-ins (80% completion rate)
-- INSERT INTO checkins (habit_id, user_id, date)
-- SELECT
--   'habit-1',
--   '00000000-0000-0000-0000-000000000001',
--   d::date
-- FROM generate_series(
--   current_date - interval '30 days',
--   current_date - interval '1 day',
--   interval '1 day'
-- ) d
-- WHERE random() < 0.8;

-- You can manually run similar queries after creating your first user via the app
