-- ================================================================
--  CUTM E-Commerce — Full Database Schema
--  PostgreSQL 15+
-- ================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ----------------------------------------------------------------
-- ENUM TYPES
-- ----------------------------------------------------------------
CREATE TYPE user_role       AS ENUM ('customer', 'admin', 'vendor');
CREATE TYPE unit_category   AS ENUM ('metals', 'woodworks', 'garments', 'crafts', 'apparel');
CREATE TYPE payment_method  AS ENUM ('cash_on_delivery', 'upi', 'card', 'net_banking');
CREATE TYPE order_status    AS ENUM ('placed', 'processed', 'out_for_delivery', 'delivered', 'cancelled');
CREATE TYPE delivery_stage  AS ENUM ('order_placed', 'order_processed', 'out_for_delivery', 'delivered');

-- ----------------------------------------------------------------
-- USERS
-- ----------------------------------------------------------------
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(120) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  phone         VARCHAR(15),
  password_hash VARCHAR(255) NOT NULL,
  role          user_role NOT NULL DEFAULT 'customer',
  avatar_url    TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);

-- ----------------------------------------------------------------
-- ADDRESSES
-- ----------------------------------------------------------------
CREATE TABLE addresses (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name       VARCHAR(120) NOT NULL,
  street     VARCHAR(255) NOT NULL,
  city       VARCHAR(100) NOT NULL,
  state      VARCHAR(100) NOT NULL DEFAULT 'Odisha',
  pincode    VARCHAR(10) NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_addresses_user ON addresses(user_id);

-- ----------------------------------------------------------------
-- UNITS (Centurion Fab Unit, Woodworks, Gram Tarang, etc.)
-- ----------------------------------------------------------------
CREATE TABLE units (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        VARCHAR(120) NOT NULL UNIQUE,
  slug        VARCHAR(120) NOT NULL UNIQUE,
  description TEXT,
  category    unit_category NOT NULL,
  logo_url    TEXT,
  banner_url  TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------
-- PRODUCTS
-- ----------------------------------------------------------------
CREATE TABLE products (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  unit_id     UUID NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  name        VARCHAR(200) NOT NULL,
  description TEXT,
  price       NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  stock       INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image_url   TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_products_unit ON products(unit_id);
CREATE INDEX idx_products_active ON products(is_active);

-- ----------------------------------------------------------------
-- CART ITEMS
-- ----------------------------------------------------------------
CREATE TABLE cart_items (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity   INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  added_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

CREATE INDEX idx_cart_user ON cart_items(user_id);

-- ----------------------------------------------------------------
-- ORDERS
-- ----------------------------------------------------------------
CREATE TABLE orders (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id        UUID NOT NULL REFERENCES users(id),
  address_id     UUID NOT NULL REFERENCES addresses(id),
  subtotal       NUMERIC(10,2) NOT NULL,
  shipping_fee   NUMERIC(10,2) NOT NULL DEFAULT 50,
  total          NUMERIC(10,2) NOT NULL,
  payment_method payment_method NOT NULL DEFAULT 'cash_on_delivery',
  status         order_status NOT NULL DEFAULT 'placed',
  placed_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);

-- ----------------------------------------------------------------
-- ORDER ITEMS
-- ----------------------------------------------------------------
CREATE TABLE order_items (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id   UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  quantity   INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10,2) NOT NULL
);

CREATE INDEX idx_order_items_order ON order_items(order_id);

-- ----------------------------------------------------------------
-- DELIVERY TRACKING
-- ----------------------------------------------------------------
CREATE TABLE delivery_tracking (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id   UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE UNIQUE,
  stage      delivery_stage NOT NULL DEFAULT 'order_placed',
  note       TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------
-- NOTIFICATIONS
-- ----------------------------------------------------------------
CREATE TABLE notifications (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message    TEXT NOT NULL,
  is_read    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notif_user ON notifications(user_id);
CREATE INDEX idx_notif_unread ON notifications(user_id, is_read) WHERE is_read = FALSE;

-- ----------------------------------------------------------------
-- SEED DATA
-- ----------------------------------------------------------------
INSERT INTO units (name, slug, description, category) VALUES
  ('Centurion Fab Unit',    'centurion-fab-unit',    'Metals: Almirah, Gates, Tables, Chairs', 'metals'),
  ('Centurion Woodworks',   'centurion-woodworks',   'Furniture: Home & Office Chairs',        'woodworks'),
  ('Gram Tarang Garments',  'gram-tarang-garments',  'Uniforms & Bags',                        'garments'),
  ('Susmita Enterprises',   'susmita-enterprises',   'Upcycled Apparel',                       'apparel'),
  ('Centurion Crafts',      'centurion-crafts',      'Handmade Ceramics & Stationery',         'crafts');
