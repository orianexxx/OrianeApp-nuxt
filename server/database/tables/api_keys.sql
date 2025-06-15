CREATE TABLE api_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  secret text NOT NULL,
  disabled boolean NOT NULL DEFAULT false,
  last_used timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
