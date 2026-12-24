-- Google supplies given_name / family_name alongside the full name. Storing them
-- separately lets the UI greet a user by first name without guessing where to
-- split display_name. Both are nullable: OIDC guarantees neither claim.
ALTER TABLE users
    ADD COLUMN first_name VARCHAR(255),
    ADD COLUMN last_name  VARCHAR(255);
