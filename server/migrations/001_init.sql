-- AMIRAN STONE — shared database schema (storefront + admin use the same tables).
create extension if not exists "pgcrypto";

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null unique,
  email text unique,
  password_hash text not null,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  image_url text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  code text not null unique,
  name text not null,
  category_id uuid references categories(id) on delete set null,
  stone_type text not null default '',
  color text not null default '',
  price bigint not null default 0,
  price_unit text not null default 'متر مربع',
  dimensions text not null default '',
  thickness text not null default '',
  finish text not null default '',
  application text not null default '',
  stock_status text not null default 'in_stock'
    check (stock_status in ('in_stock', 'low_stock', 'on_order', 'out_of_stock')),
  stock_quantity integer not null default 0,
  short_description text not null default '',
  description text not null default '',
  specifications jsonb not null default '[]'::jsonb,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  views integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  url text not null,
  sort_order integer not null default 0
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references users(id) on delete set null,
  customer_name text not null,
  phone text not null,
  city text not null default '',
  notes text not null default '',
  admin_notes text not null default '',
  status text not null default 'new'
    check (status in ('new', 'reviewing', 'confirmed', 'preparing', 'completed', 'cancelled')),
  total_amount bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  product_name text not null,
  product_code text not null default '',
  unit_price bigint not null default 0,
  quantity integer not null default 1
);

create table if not exists contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  subject text not null default '',
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists testimonials (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  avatar_url text not null default '',
  rating integer not null default 5 check (rating between 1 and 5),
  content text not null,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null default '',
  image_url text not null default '',
  description text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists settings (
  id integer primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on products (category_id);
create index if not exists products_published_idx on products (is_published, created_at desc);
create index if not exists product_images_product_idx on product_images (product_id, sort_order);
create index if not exists orders_created_idx on orders (created_at desc);
create index if not exists orders_user_idx on orders (user_id);
create index if not exists order_items_order_idx on order_items (order_id);
