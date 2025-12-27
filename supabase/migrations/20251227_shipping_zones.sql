create table if not exists shipping_zones (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) not null,
  name text not null,
  price numeric not null DEFAULT 0,
  created_at timestamptz default now()
);

alter table profiles add column if not exists notification_preferences jsonb default '{"newOrders": true, "emailUpdates": true}';
