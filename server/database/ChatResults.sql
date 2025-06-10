CREATE TABLE ChatResults (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chatId uuid REFERENCES Chats(id) ON DELETE CASCADE,
  videoCodes text[] NOT NULL,
  message text,
  createdAt timestamptz NOT NULL DEFAULT now()
);
