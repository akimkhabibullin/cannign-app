CREATE TABLE IF NOT EXISTS account_deletion_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  auth_id TEXT NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  email TEXT,
  status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'reviewing', 'completed', 'cancelled')),
  requested_at TIMESTAMP DEFAULT NOW(),
  notes TEXT
);

CREATE INDEX IF NOT EXISTS idx_account_deletion_requests_auth_id ON account_deletion_requests(auth_id);
CREATE INDEX IF NOT EXISTS idx_account_deletion_requests_status ON account_deletion_requests(status);

GRANT SELECT, INSERT ON account_deletion_requests TO authenticated;

ALTER TABLE account_deletion_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own deletion request"
  ON account_deletion_requests
  FOR INSERT
  WITH CHECK (auth_id = auth.uid()::text);

CREATE POLICY "Users can read own deletion requests"
  ON account_deletion_requests
  FOR SELECT
  USING (auth_id = auth.uid()::text);
