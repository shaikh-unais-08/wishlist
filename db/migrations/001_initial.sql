CREATE TABLE IF NOT EXISTS budget (
  id SMALLINT PRIMARY KEY CHECK (id = 1),
  income INTEGER NOT NULL DEFAULT 0 CHECK (income >= 0),
  expenses INTEGER NOT NULL DEFAULT 0 CHECK (expenses >= 0),
  buffer INTEGER NOT NULL DEFAULT 0 CHECK (buffer >= 0),
  saved INTEGER NOT NULL DEFAULT 0 CHECK (saved >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO budget (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS wishlist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 120),
  price INTEGER NOT NULL CHECK (price > 0),
  priority TEXT NOT NULL CHECK (priority IN ('High', 'Medium', 'Low')),
  type TEXT NOT NULL CHECK (type IN ('Need', 'Want')),
  target_date DATE,
  product_link TEXT,
  note TEXT CHECK (note IS NULL OR length(note) <= 1000),
  bought BOOLEAN NOT NULL DEFAULT FALSE,
  price_paid INTEGER CHECK (price_paid IS NULL OR price_paid >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS wishlist_items_active_order
  ON wishlist_items (bought, created_at DESC);
