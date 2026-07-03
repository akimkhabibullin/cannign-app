# Supabase Setup

## Environment

The app uses Expo public environment variables at runtime:

```bash
EXPO_PUBLIC_SUPABASE_URL=https://jhygfxahxtiwtdtnxhvg.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

`.env` is ignored by git, so keep real keys local.

## GitHub Integration

1. In Supabase, open your project and go to **Integrations > GitHub**.
2. Connect the GitHub repository for this app.
3. Set the working directory to `.`.
4. Keep the migration folder at `supabase/migrations`.
5. Push `supabase/migrations/20240101000000_initial_schema.sql` to GitHub.
6. In Supabase, confirm the migration ran from the dashboard migration history.

## API And RLS Checklist

1. In Supabase, keep the Data API enabled for the project.
2. Do not expose tables beyond what RLS and grants allow.
3. Keep RLS enabled on `recipes`, `users`, `shopping_lists`, and `favorites`.
4. `recipes` should allow anon and authenticated `SELECT`.
5. User-owned tables should only allow authenticated users to read/write their own rows.

## Local Commands

```bash
npm install
npm run typecheck
npm run test:supabase
npm run start
```

`npm run test:supabase` performs a read-only `recipes` query using `.env`.

## Fix Permission Denied

If `npm run test:supabase` prints `permission denied for table recipes`, run this in the Supabase SQL editor or push the repair migration in `supabase/migrations/20260701000000_fix_recipe_read_permissions.sql`:

```sql
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON TABLE public.recipes TO anon, authenticated;

ALTER TABLE public.recipes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read recipes" ON public.recipes;
CREATE POLICY "Anyone can read recipes"
  ON public.recipes
  FOR SELECT
  TO anon, authenticated
  USING (true);
```
