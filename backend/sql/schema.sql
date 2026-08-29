-- ═══════════════════════════════════════════════════════════════
-- Maison Aurélie — PostgreSQL schema (Supabase)
-- Run this first in the Supabase SQL editor
-- ═══════════════════════════════════════════════════════════════

create extension if not exists "uuid-ossp";

-- ── 1. Users ─────────────────────────────────────────────────
create table if not exists public.users (
  id           uuid primary key default uuid_generate_v4(),
  name         text not null,
  email        text not null unique,
  password_hash text not null,
  role         text not null default 'customer' check (role in ('customer', 'admin')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists idx_users_email on public.users (lower(email));
create index if not exists idx_users_role on public.users (role);

-- ── 2. Products ──────────────────────────────────────────────
create table if not exists public.products (
  id               uuid primary key default uuid_generate_v4(),
  name             text not null,
  slug             text not null unique,
  description      text not null,
  price            numeric(10,2) not null check (price >= 0),
  category         text not null,
  gender           text check (gender in ('men', 'women', 'unisex')),
  fragrance_family text not null,
  top_notes        text[] not null default '{}',
  heart_notes      text[] not null default '{}',
  base_notes       text[] not null default '{}',
  longevity        text,
  sillage          text,
  season           text,
  occasion         text,
  rating           numeric(2,1) check (rating between 0 and 5),
  stock            integer not null default 0 check (stock >= 0),
  image_url        text,
  is_featured      boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists idx_products_slug on public.products (slug);
create index if not exists idx_products_category on public.products (category);
create index if not exists idx_products_gender on public.products (gender);
create index if not exists idx_products_family on public.products (fragrance_family);
create index if not exists idx_products_featured on public.products (is_featured);
create index if not exists idx_products_name_trgm on public.products using gin (name gin_trgm_ops);

-- ── 3. Product images ────────────────────────────────────────
create table if not exists public.product_images (
  id          uuid primary key default uuid_generate_v4(),
  product_id  uuid not null references public.products (id) on delete cascade,
  url         text not null,
  alt_text    text,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

create index if not exists idx_product_images_product on public.product_images (product_id);

-- ── 4. Cart items ────────────────────────────────────────────
create table if not exists public.cart_items (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid not null references public.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  quantity   integer not null check (quantity > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create index if not exists idx_cart_items_user on public.cart_items (user_id);
-- Maison Aurélie — database schema (tables + indexes)
-- Run this in the Supabase SQL editor once your project is created.

create extension if not exists "uuid-ossp";

-- ── Users ─────────────────────────────────────────────────
create table public.users (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  email text unique not null,
  password_hash text not null,
  role text check (role in ('customer','admin')) not null default 'customer',
  created_at timestamp without time zone default (now() at time zone 'utc'),
  updated_at timestamp without time zone default (now() at time zone 'utc')
);

-- ── Products ─────────────────────────────────────────────
create table public.products (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text unique not null,
  description text not null,
  price numeric(8,2) not null check (price > 0),
  category text not null,
  gender text check (gender in ('men','women','unisex')),
  fragrance_family text,
  top_notes text[],
  heart_notes text[],
  base_notes text[],
  longevity text,
  sillage text,
  season text,
  occasion text,
  rating numeric(2,1) check (rating >= 0 and rating <= 5),
  stock integer not null default 0 check (stock >= 0),
  image_url text,
  is_featured boolean default false,
  created_at timestamp without time zone default (now() at time zone 'utc'),
  updated_at timestamp without time zone default (now() at time zone 'utc')
);

-- ── Product images (optional gallery) ────────────────────
create table public.product_images (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid not null references public.products on delete cascade,
  image_url text not null,
  sort_order integer default 0,
  created_at timestamp without time zone default (now() at time zone 'utc')
);

-- ── Cart ─────────────────────────────────────────────────
create table public.cart_items (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users on delete cascade,
  product_id uuid not null references public.products on delete cascade,
  quantity integer not null check (quantity between 1 and 99),
  created_at timestamp without time zone default (now() at time zone 'utc'),
  unique (user_id, product_id)
);

-- ── Orders + lines ───────────────────────────────────────
create table public.orders (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users on delete cascade,
  status text check (status in ('pending','confirmed','processing','shipped','delivered','cancelled')) default 'pending' not null,
  subtotal numeric(10,2) not null default 0,
  shipping numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  shipping_address jsonb,
  created_at timestamp without time zone default (now() at time zone 'utc'),
  updated_at timestamp without time zone default (now() at time zone 'utc')
);

create table public.order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references public.orders on delete cascade,
  product_id uuid references public.products,
  product_name text not null,
  unit_price numeric(8,2) not null,
  quantity integer not null check (quantity > 0),
  line_total numeric(10,2) not null,
  created_at timestamp without time zone default (now() at time zone 'utc')
);

-- ── Scent quiz ───────────────────────────────────────────
create table public.scent_quiz_results (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users on delete cascade,
  environment text[],
  mood text[],
  preferred_time text,
  preferred_notes text[],
  personality text,
  scent_identity text,
  created_at timestamp without time zone default (now() at time zone 'utc')
);

-- ── Journal ─────────────────────────────────────────────
create table public.journal_articles (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  slug text unique not null,
  excerpt text,
  content text not null,
  category text not null,
  image_url text,
  author text not null,
  published boolean default false,
  published_at timestamp without time zone,
  created_at timestamp without time zone default (now() at time zone 'utc'),
  updated_at timestamp without time zone default (now() at time zone 'utc')
);

-- ── Contact messages ─────────────────────────────────────
create table public.contact_messages (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  read boolean default false,
  created_at timestamp without time zone default (now() at time zone 'utc')
);

-- ── Indexes ──────────────────────────────────────────────
create index idx_products_slug on public.products (slug);
create index idx_products_category on public.products (category);
create index idx_products_gender on public.products (gender);
create index idx_products_name on public.products using gin (to_tsvector('simple', name));
create index idx_products_featured on public.products (is_featured);
create index idx_journal_slug on public.journal_articles (slug);
create index idx_journal_category on public.journal_articles (category);
create index idx_journal_published on public.journal_articles (published);
create index idx_users_email on public.users (email);
create index idx_orders_user on public.orders (user_id);
create index idx_orders_status on public.orders (status);
create index idx_cart_user on public.cart_items (user_id);
create index idx_contact_email on public.contact_messages (email);
create index idx_quiz_user on public.scent_quiz_results (user_id);
-- ── 5. Orders ────────────────────────────────────────────────
create type public.order_status as enum ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled');

create table if not exists public.orders (
  id               uuid primary key default uuid_generate_v4(),
  user_id          uuid not null references public.users (id) on delete cascade,
  status           public.order_status not null default 'pending',
  subtotal         numeric(10,2) not null default 0,
  shipping         numeric(10,2) not null default 0,
  total            numeric(10,2) not null default 0,
  shipping_address jsonb,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists idx_orders_user on public.orders (user_id);
create index if not exists idx_orders_status on public.orders (status);

-- ── 6. Order items ───────────────────────────────────────────
create table if not exists public.order_items (
  id           uuid primary key default uuid_generate_v4(),
  order_id     uuid not null references public.orders (id) on delete cascade,
  product_id   uuid references public.products (id) on delete set null,
  product_name text not null,
  unit_price   numeric(10,2) not null,
  quantity     integer not null check (quantity > 0),
  line_total   numeric(10,2) not null
);

create index if not exists idx_order_items_order on public.order_items (order_id);

-- ── 7. Scent quiz results ────────────────────────────────────
create table if not exists public.scent_quiz_results (
  id               uuid primary key default uuid_generate_v4(),
  user_id          uuid not null references public.users (id) on delete cascade,
  environment      text,
  mood             text,
  preferred_time   text,
  preferred_notes  text[],
  personality      text,
  scent_identity   text,
  created_at       timestamptz not null default now()
);

create index if not exists idx_quiz_results_user on public.scent_quiz_results (user_id);

-- ── 8. Journal articles ──────────────────────────────────────
create table if not exists public.journal_articles (
  id           uuid primary key default uuid_generate_v4(),
  title        text not null,
  slug         text not null unique,
  content      text not null,
  excerpt      text,
  category     text not null,
  image_url    text,
  author       text not null,
  published    boolean not null default false,
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists idx_journal_slug on public.journal_articles (slug);
create index if not exists idx_journal_published on public.journal_articles (published, published_at);

-- ── 9. Contact messages ──────────────────────────────────────
create table if not exists public.contact_messages (
  id         uuid primary key default uuid_generate_v4(),
  name       text not null,
  email      text not null,
  subject    text not null,
  message    text not null,
  read       boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_contact_read on public.contact_messages (read, created_at desc);

-- ── Auto-update updated_at ───────────────────────────────────
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_users_updated_at on public.users;
create trigger trg_users_updated_at before update on public.users for each row execute function public.set_updated_at();

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at before update on public.products for each row execute function public.set_updated_at();

drop trigger if exists trg_cart_items_updated_at on public.cart_items;
create trigger trg_cart_items_updated_at before update on public.cart_items for each row execute function public.set_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at before update on public.orders for each row execute function public.set_updated_at();

drop trigger if exists trg_journal_articles_updated_at on public.journal_articles;
create trigger trg_journal_articles_updated_at before update on public.journal_articles for each row execute function public.set_updated_at();