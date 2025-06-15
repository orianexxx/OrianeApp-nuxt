CREATE TABLE chat_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id uuid REFERENCES chats(id) ON DELETE CASCADE,
  video_codes text[] NOT NULL,
  message text,
  created_at timestamptz NOT NULL DEFAULT now()
);
