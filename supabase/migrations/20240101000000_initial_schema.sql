-- RECIPES TABLE
CREATE TABLE IF NOT EXISTS recipes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('jam', 'pickle', 'ferment', 'compote', 'sauce', 'mushroom', 'other')),
  description TEXT,
  ingredients JSONB NOT NULL,
  steps JSONB NOT NULL,
  prep_time INTEGER,
  cook_time INTEGER,
  difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')),
  yield TEXT,
  is_premium BOOLEAN DEFAULT false,
  image_urls TEXT[],
  tips TEXT,
  origin_story TEXT,
  season TEXT CHECK (season IN ('spring', 'summer', 'autumn', 'winter', 'year-round')),
  featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

-- USERS TABLE
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_id TEXT UNIQUE NOT NULL,
  family_name TEXT,
  motivation TEXT CHECK (motivation IN ('stockpile', 'learn', 'nostalgia', 'casual', 'experiment')),
  skill_level TEXT CHECK (skill_level IN ('beginner', 'intermediate', 'advanced', 'experimental')),
  favorite_ingredients TEXT[],
  notifications_enabled BOOLEAN DEFAULT true,
  is_premium BOOLEAN DEFAULT false,
  premium_purchase_date TIMESTAMP,
  premium_transaction_id TEXT,
  premium_purchase_token TEXT,
  email TEXT,
  onboarding_completed BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  last_active TIMESTAMP DEFAULT NOW()
);

-- SHOPPING LISTS TABLE
CREATE TABLE IF NOT EXISTS shopping_lists (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  items JSONB NOT NULL,
  last_updated TIMESTAMP DEFAULT NOW()
);

-- FAVORITES TABLE
CREATE TABLE IF NOT EXISTS favorites (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  recipe_ids UUID[],
  last_updated TIMESTAMP DEFAULT NOW()
);

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_recipes_category ON recipes(category);
CREATE INDEX IF NOT EXISTS idx_recipes_season ON recipes(season);
CREATE INDEX IF NOT EXISTS idx_recipes_difficulty ON recipes(difficulty);
CREATE INDEX IF NOT EXISTS idx_recipes_is_premium ON recipes(is_premium);
CREATE INDEX IF NOT EXISTS idx_users_auth_id ON users(auth_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_shopping_lists_user_id_unique ON shopping_lists(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_favorites_user_id_unique ON favorites(user_id);

-- GRANTS
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON recipes TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON users TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON shopping_lists TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON favorites TO authenticated;

-- RLS POLICIES
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopping_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

-- RECIPES POLICIES
CREATE POLICY "Anyone can read recipes" ON recipes FOR SELECT USING (true);

-- USERS POLICIES
CREATE POLICY "Users can read own profile" ON users FOR SELECT USING (auth_id = auth.uid()::text);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth_id = auth.uid()::text);
CREATE POLICY "Users can insert own profile" ON users FOR INSERT WITH CHECK (auth_id = auth.uid()::text);

-- SHOPPING LISTS POLICIES
CREATE POLICY "Users can read own shopping list" ON shopping_lists FOR SELECT USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()::text));
CREATE POLICY "Users can insert own shopping list" ON shopping_lists FOR INSERT WITH CHECK (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()::text));
CREATE POLICY "Users can update own shopping list" ON shopping_lists FOR UPDATE USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()::text));
CREATE POLICY "Users can delete own shopping list" ON shopping_lists FOR DELETE USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()::text));

-- FAVORITES POLICIES
CREATE POLICY "Users can read own favorites" ON favorites FOR SELECT USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()::text));
CREATE POLICY "Users can insert own favorites" ON favorites FOR INSERT WITH CHECK (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()::text));
CREATE POLICY "Users can update own favorites" ON favorites FOR UPDATE USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()::text));
CREATE POLICY "Users can delete own favorites" ON favorites FOR DELETE USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()::text));

-- SAMPLE DATA
INSERT INTO recipes (title, category, description, ingredients, steps, prep_time, cook_time, difficulty, yield, is_premium, tips, origin_story, season, featured)
VALUES (
  'Classic Strawberry Varenie (Jam)',
  'jam',
  'The taste of Russian summer in every spoonful.',
  '[{"name":"Strawberries","amount":2,"unit":"kg"},{"name":"Sugar","amount":1.5,"unit":"kg"},{"name":"Lemon juice","amount":2,"unit":"tbsp"}]'::jsonb,
  '[{"step":1,"description":"Wash and hull strawberries."},{"step":2,"description":"Layer with sugar, let sit 2-3 hours."},{"step":3,"description":"Bring to boil, reduce to simmer."},{"step":4,"description":"Cook 30-40 minutes, add lemon juice."},{"step":5,"description":"Test for set on cold plate."},{"step":6,"description":"Pour into sterilized jars."}]'::jsonb,
  20, 40, 'easy', '6 jars', false, 'Use slightly unripe strawberries.', 'My grandmother in Vladimir made this every August.', 'summer', true
);

INSERT INTO recipes (title, category, description, ingredients, steps, prep_time, cook_time, difficulty, yield, is_premium, tips, origin_story, season, featured)
VALUES (
  'Russian Pickled Cucumbers (Ogurtsy)',
  'pickle',
  'Crisp, tangy, and absolutely addictive.',
  '[{"name":"Pickling cucumbers","amount":2,"unit":"kg"},{"name":"Dill","amount":1,"unit":"bunch"},{"name":"Garlic","amount":6,"unit":"cloves"},{"name":"Horseradish leaves","amount":2,"unit":"leaves"},{"name":"Black peppercorns","amount":10,"unit":"peppercorns"},{"name":"Bay leaves","amount":3,"unit":"leaves"},{"name":"Salt","amount":3,"unit":"tbsp"},{"name":"Sugar","amount":1,"unit":"tbsp"},{"name":"Water","amount":1.5,"unit":"liters"}]'::jsonb,
  '[{"step":1,"description":"Wash cucumbers, soak 2 hours."},{"step":2,"description":"Layer spices in sterilized jars."},{"step":3,"description":"Pack cucumbers tightly."},{"step":4,"description":"Boil brine, pour over cucumbers."},{"step":5,"description":"Seal jars, cool."},{"step":6,"description":"Wait 2-3 weeks before opening."}]'::jsonb,
  30, 20, 'medium', '6 jars', false, 'Use young, firm cucumbers.', 'Every Russian family has their own pickling recipe.', 'summer', true
);

INSERT INTO recipes (title, category, description, ingredients, steps, prep_time, cook_time, difficulty, yield, is_premium, tips, origin_story, season, featured)
VALUES (
  'Fermented Cabbage (Kvashenaya Kapusta)',
  'ferment',
  'The Russian superfood - packed with probiotics.',
  '[{"name":"Cabbage","amount":3,"unit":"kg"},{"name":"Carrots","amount":3,"unit":"medium"},{"name":"Salt","amount":3,"unit":"tbsp"},{"name":"Caraway seeds","amount":1,"unit":"tbsp"}]'::jsonb,
  '[{"step":1,"description":"Shred cabbage, grate carrots."},{"step":2,"description":"Mix with salt, massage until juicy."},{"step":3,"description":"Pack tightly into crock."},{"step":4,"description":"Weigh down with plate and weight."},{"step":5,"description":"Ferment 3-5 days, pierce daily."},{"step":6,"description":"Refrigerate when ready."}]'::jsonb,
  25, 0, 'medium', '4 liters', false, 'Don''t use iodized salt.', 'My grandmother in Siberia made this every autumn.', 'autumn', true
);

INSERT INTO recipes (title, category, description, ingredients, steps, prep_time, cook_time, difficulty, yield, is_premium, tips, origin_story, season, featured)
VALUES (
  'Premium Wild Mushroom Preserve',
  'mushroom',
  'A true delicacy - wild mushrooms preserved with aromatic spices.',
  '[{"name":"Wild mushrooms (boletus)","amount":2,"unit":"kg"},{"name":"Onion","amount":2,"unit":"large"},{"name":"Garlic","amount":4,"unit":"cloves"},{"name":"Vinegar","amount":0.5,"unit":"cup"},{"name":"Vegetable oil","amount":0.5,"unit":"cup"},{"name":"Bay leaves","amount":4,"unit":"leaves"},{"name":"Black peppercorns","amount":12,"unit":"peppercorns"},{"name":"Salt","amount":2,"unit":"tbsp"}]'::jsonb,
  '[{"step":1,"description":"Clean mushrooms with brush."},{"step":2,"description":"Boil in salted water 10 min, drain."},{"step":3,"description":"Saute onions and garlic."},{"step":4,"description":"Add mushrooms, vinegar, spices."},{"step":5,"description":"Simmer 30 minutes."},{"step":6,"description":"Pack into jars, cover with oil."}]'::jsonb,
  40, 45, 'hard', '4 jars', true, 'Use only fresh, firm mushrooms.', 'My grandfather in Pskov was a master forager.', 'autumn', false
);
