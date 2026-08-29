-- ═══════════════════════════════════════════════════════════════
-- Maison Aurélie — Helper functions (run after schema.sql)
-- ═══════════════════════════════════════════════════════════════

-- Atomic stock decrement (guards against overselling)
create or replace function public.decrement_stock(p_id uuid, p_qty integer)
returns void as $$
begin
  update public.products
  set stock = stock - p_qty
  where id = p_id and stock >= p_qty;
end;
$$ language plpgsql;

-- Atomic stock increment (used when cancelling orders)
create or replace function public.increment_stock(p_id uuid, p_qty integer)
returns void as $$
begin
  update public.products
  set stock = stock + p_qty
  where id = p_id;
end;
$$ language plpgsql;
-- Maison Aurélie — schema helpers (timestamps, stock safety, realtime)

create or replace function public.handle_updated()
returns trigger as $$
begin
  new.updated_at := (now() at time zone 'utc');
  return new;
end;
$$ language 'plpgsql';

create trigger trg_users_updated
  before update on public.users for each row execute function public.handle_updated();
create trigger trg_products_updated
  before update on public.products for each row execute function public.handle_updated();
create trigger trg_orders_updated
  before update on public.orders for each row execute function public.handle_updated();
create trigger trg_journal_updated
  before update on public.journal_articles for each row execute function public.handle_updated();

-- Decrement stock atomically (guards against overselling)
create or replace function public.decrement_stock(p_id uuid, p_qty integer)
returns void as $$
begin
  update public.products
    set stock = stock - p_qty
    where id = p_id and stock >= p_qty;
end;
$$ language 'plpgsql';

-- Restore stock when an order is cancelled
create or replace function public.increment_stock(p_id uuid, p_qty integer)
returns void as $$
begin
  update public.products
    set stock = stock + p_qty
    where id = p_id;
end;
$$ language 'plpgsql';

-- Disable realtime for tables not streamed to the frontend
alter publication supabase_realtime drop table 
  public.users, public.products, public.cart_items, 
  public.orders, public.order_items, public.scent_quiz_results,
  public.journal_articles, public.contact_messages, public.product_images;