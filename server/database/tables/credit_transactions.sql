CREATE TABLE credit_transactions (
  id                  uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id             uuid        REFERENCES chats(id)           ON DELETE SET NULL,
  api_key_id          uuid        REFERENCES api_keys(id)        ON DELETE SET NULL,
  transaction_type_id uuid        REFERENCES transaction_types(id) ON DELETE SET NULL,
  name                text        NOT NULL,
  description         text,
  amount              integer     NOT NULL,
  auth_type           text        NOT NULL CHECK (auth_type IN ('chat','api_key')),
  created_at          timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT one_source CHECK (
    (chat_id    IS NOT NULL)::int +
    (api_key_id IS NOT NULL)::int = 1
  )
);

CREATE INDEX idx_credit_tx_api_key ON credit_transactions(api_key_id);
CREATE INDEX idx_credit_tx_chat    ON credit_transactions(chat_id);
