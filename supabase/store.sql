-- Run once in the Supabase SQL editor. Orders are only reachable with the service role key (server side).
create extension if not exists pgcrypto;

create table if not exists blanc_orders (
  id uuid primary key default gen_random_uuid(),
  rzp_order_id text unique not null,
  rzp_payment_id text,
  items text[] not null,
  amount_inr integer not null,
  status text not null default 'created',
  code text unique,
  redeemed_by text,
  redeemed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table blanc_orders enable row level security;
-- No policies on purpose: the browser (anon key) can never read or write this table.
