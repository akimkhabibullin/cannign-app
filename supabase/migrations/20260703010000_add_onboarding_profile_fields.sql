ALTER TABLE users
  ADD COLUMN IF NOT EXISTS first_name TEXT,
  ADD COLUMN IF NOT EXISTS last_name TEXT,
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS units TEXT CHECK (units IN ('metric', 'imperial')),
  ADD COLUMN IF NOT EXISTS altitude_feet INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS experience_level TEXT CHECK (experience_level IN ('beginner', 'intermediate', 'advanced')),
  ADD COLUMN IF NOT EXISTS favorite_categories TEXT[],
  ADD COLUMN IF NOT EXISTS recommendation_preferences TEXT[];
