CREATE TABLE organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  website text,
  address text,
  created_at timestamptz NOT NULL DEFAULT now()
);
