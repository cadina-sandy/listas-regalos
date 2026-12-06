CREATE SCHEMA IF NOT EXISTS wishlist;
REVOKE ALL ON SCHEMA wishlist FROM PUBLIC;
CREATE TABLE IF NOT EXISTS wishlist.lists (
 id uuid PRIMARY KEY,
 owner_id text NOT NULL,
 data jsonb NOT NULL,
 version integer NOT NULL DEFAULT 1,
 share_token text UNIQUE,
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS lists_owner ON wishlist.lists(owner_id);
CREATE TABLE IF NOT EXISTS wishlist.reservations (
 list_id uuid NOT NULL REFERENCES wishlist.lists(id) ON DELETE CASCADE,
 gift_id uuid NOT NULL,
 user_id text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (list_id, gift_id)
);
ALTER TABLE wishlist.lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlist.reservations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA wishlist FROM PUBLIC;
