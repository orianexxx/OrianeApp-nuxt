CREATE TABLE ApiKeys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  userId uuid REFERENCES Users(userId) ON DELETE CASCADE,
  secret text NOT NULL,
  disabled boolean NOT NULL DEFAULT false,
  lastUsed timestamptz,
  createdAt timestamptz NOT NULL DEFAULT now()
);
