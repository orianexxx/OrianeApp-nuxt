CREATE TABLE chats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  image_url text,
  name text NOT NULL,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);
