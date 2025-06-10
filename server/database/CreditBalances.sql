CREATE TABLE CreditBalances (
  organizationId uuid PRIMARY KEY REFERENCES Organizations(id) ON DELETE CASCADE,
  balance integer NOT NULL DEFAULT 0,
  updatedAt timestamptz NOT NULL DEFAULT now()
);
