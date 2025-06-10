CREATE TABLE Users (
  userId uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organizationId uuid REFERENCES Organizations(id) ON DELETE SET NULL,
  firstName text,
  lastName text,
  organization text
);
