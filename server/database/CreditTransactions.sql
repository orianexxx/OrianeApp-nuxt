CREATE TABLE CreditTransactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chatId uuid REFERENCES Chats(id) ON DELETE SET NULL,
  apiKeyId uuid REFERENCES ApiKeys(id) ON DELETE SET NULL,
  userId uuid REFERENCES Users(userId) ON DELETE SET NULL,
  organizationId uuid REFERENCES Organizations(id) ON DELETE SET NULL,
  txTypeId uuid REFERENCES TransactionTypes(id) ON DELETE SET NULL,
  name text NOT NULL,
  description text,
  amount integer NOT NULL,
  createdAt timestamptz NOT NULL DEFAULT now()
);
