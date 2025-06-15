CREATE TABLE credit_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id uuid REFERENCES chats(id) ON DELETE SET NULL,
  api_key_id uuid REFERENCES api_keys(id) ON DELETE SET NULL,
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  organization_id uuid REFERENCES organizations(id) ON DELETE SET NULL,
  transaction_type_id uuid REFERENCES transaction_types(id) ON DELETE SET NULL,
  name text NOT NULL,
  description text,
  amount integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
