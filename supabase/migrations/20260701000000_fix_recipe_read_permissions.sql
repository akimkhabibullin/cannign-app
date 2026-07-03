-- Allows the mobile app to read public recipes with the anon key.
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON TABLE public.recipes TO anon, authenticated;

ALTER TABLE public.recipes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read recipes" ON public.recipes;
CREATE POLICY "Anyone can read recipes"
  ON public.recipes
  FOR SELECT
  TO anon, authenticated
  USING (true);
