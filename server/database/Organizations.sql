CREATE TABLE Organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  website text,
  address text,
  createdAt timestamptz NOT NULL DEFAULT now()
);
