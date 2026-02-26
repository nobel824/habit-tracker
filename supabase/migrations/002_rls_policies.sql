-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY profiles_select ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY profiles_update ON profiles FOR UPDATE USING (auth.uid() = id);

-- Habits policies
CREATE POLICY habits_select ON habits FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY habits_insert ON habits FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY habits_update ON habits FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY habits_delete ON habits FOR DELETE USING (auth.uid() = user_id);

-- Checkins policies
CREATE POLICY checkins_select ON checkins FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY checkins_insert ON checkins FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY checkins_update ON checkins FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY checkins_delete ON checkins FOR DELETE USING (auth.uid() = user_id);

-- Subscriptions policies
CREATE POLICY subs_select ON subscriptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY subs_insert ON subscriptions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY subs_update ON subscriptions FOR UPDATE USING (auth.uid() = user_id);
