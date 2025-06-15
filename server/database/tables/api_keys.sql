CREATE TABLE api_keys (
  id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  identifier    TEXT         NOT NULL UNIQUE,
  secret_hash   TEXT         NOT NULL,
  disabled      BOOLEAN      NOT NULL DEFAULT FALSE,
  revoked       BOOLEAN      NOT NULL DEFAULT FALSE,
  name          TEXT,
  expires_at    TIMESTAMPTZ,
  last_used     TIMESTAMPTZ,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX idx_api_keys_identifier
  ON api_keys(identifier);
