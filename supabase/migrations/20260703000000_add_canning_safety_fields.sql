ALTER TABLE recipes
  ADD COLUMN IF NOT EXISTS processing_method TEXT,
  ADD COLUMN IF NOT EXISTS acidity_level TEXT,
  ADD COLUMN IF NOT EXISTS shelf_stable BOOLEAN,
  ADD COLUMN IF NOT EXISTS requires_refrigeration BOOLEAN,
  ADD COLUMN IF NOT EXISTS jar_size TEXT,
  ADD COLUMN IF NOT EXISTS headspace TEXT,
  ADD COLUMN IF NOT EXISTS base_processing_time_minutes INTEGER,
  ADD COLUMN IF NOT EXISTS altitude_adjustment_notes TEXT,
  ADD COLUMN IF NOT EXISTS pressure_canning_notes TEXT,
  ADD COLUMN IF NOT EXISTS safety_notes TEXT,
  ADD COLUMN IF NOT EXISTS tested_source_note TEXT,
  ADD COLUMN IF NOT EXISTS beginner_friendly BOOLEAN,
  ADD COLUMN IF NOT EXISTS storage_guidance TEXT,
  ADD COLUMN IF NOT EXISTS spoilage_warning TEXT,
  ADD COLUMN IF NOT EXISTS equipment_needed JSONB,
  ADD COLUMN IF NOT EXISTS do_not_modify_warning BOOLEAN;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'recipes_processing_method_check'
  ) THEN
    ALTER TABLE recipes
      ADD CONSTRAINT recipes_processing_method_check
      CHECK (processing_method IN ('water_bath', 'pressure_canning', 'refrigerator', 'fermentation', 'freezer', 'not_shelf_stable'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'recipes_acidity_level_check'
  ) THEN
    ALTER TABLE recipes
      ADD CONSTRAINT recipes_acidity_level_check
      CHECK (acidity_level IN ('high_acid', 'acidified', 'low_acid', 'unknown'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_recipes_processing_method ON recipes(processing_method);
CREATE INDEX IF NOT EXISTS idx_recipes_acidity_level ON recipes(acidity_level);
CREATE INDEX IF NOT EXISTS idx_recipes_shelf_stable ON recipes(shelf_stable);
