CREATE TABLE TransactionTypes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  createdAt timestamptz NOT NULL DEFAULT now()
);
