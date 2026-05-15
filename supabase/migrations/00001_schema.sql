-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  essence INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, display_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- Cards definition table
CREATE TABLE cards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('attack','defend','heal','draw','special')),
  cost INTEGER NOT NULL,
  damage INTEGER DEFAULT 0,
  block INTEGER DEFAULT 0,
  heal INTEGER DEFAULT 0,
  draw INTEGER DEFAULT 0,
  description TEXT,
  rarity TEXT NOT NULL CHECK (rarity IN ('common','uncommon','rare','boss')),
  expansion TEXT DEFAULT 'base',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Monsters definition table
CREATE TABLE monsters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  hp INTEGER NOT NULL,
  attack INTEGER NOT NULL,
  block INTEGER DEFAULT 0,
  gold_min INTEGER DEFAULT 0,
  gold_max INTEGER DEFAULT 0,
  floor_level INTEGER NOT NULL,
  is_boss BOOLEAN DEFAULT FALSE,
  expansion TEXT DEFAULT 'base',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Runs table
CREATE TABLE runs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  score INTEGER NOT NULL,
  floor_reached INTEGER NOT NULL,
  monsters_killed INTEGER DEFAULT 0,
  gold_collected INTEGER DEFAULT 0,
  cards_in_deck INTEGER DEFAULT 0,
  survived BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Scores / leaderboard table
CREATE TABLE scores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  score INTEGER NOT NULL,
  run_id UUID REFERENCES runs(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE scores ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read all profiles, update only their own
CREATE POLICY "Profiles are viewable by everyone"
  ON profiles FOR SELECT USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);

-- Runs: users can insert their own runs, read all
CREATE POLICY "Runs are viewable by everyone"
  ON runs FOR SELECT USING (true);

CREATE POLICY "Users can insert own runs"
  ON runs FOR INSERT WITH CHECK (auth.uid() = profile_id);

-- Scores: everyone can read, users can insert their own
CREATE POLICY "Scores are viewable by everyone"
  ON scores FOR SELECT USING (true);

CREATE POLICY "Users can insert own scores"
  ON scores FOR INSERT WITH CHECK (auth.uid() = profile_id);

-- Indexes
CREATE INDEX idx_scores_score ON scores(score DESC);
CREATE INDEX idx_runs_profile_id ON runs(profile_id);
CREATE INDEX idx_scores_profile_id ON scores(profile_id);
