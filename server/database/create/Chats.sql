CREATE TABLE Chats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  userId uuid REFERENCES Users(userId) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  createdAt timestamptz NOT NULL DEFAULT now()
);
