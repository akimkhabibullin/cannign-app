ALTER TABLE users
  ADD COLUMN IF NOT EXISTS safety_acknowledged BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS safety_acknowledged_at TIMESTAMP;
