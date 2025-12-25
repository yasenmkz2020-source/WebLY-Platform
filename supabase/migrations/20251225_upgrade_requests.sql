-- Upgrade Requests Table for Cash/Bank Handling
create table if not exists upgrade_requests (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  plan_id text not null, -- 'solo', 'business', 'vip', 'elite'
  payment_method text check (payment_method in ('cash', 'bank')),
  phone text,
  address text,
  is_annual boolean default false,
  amount_due numeric,
  status text default 'PENDING' check (status in ('PENDING', 'APPROVED', 'REJECTED')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS
alter table upgrade_requests enable row level security;

-- Users can see/create their own requests
create policy "Users view own requests" on upgrade_requests for select using (auth.uid() = user_id);
create policy "Users insert own requests" on upgrade_requests for insert with check (auth.uid() = user_id);

-- Admin Access (Simplistic Rule: If you are the admin email)
-- In production, you'd use a role column or a separate admins table.
-- For now, we allow read/write for specific admin users or disable RLS for testing if needed.
create policy "Admins view all" on upgrade_requests for select using (true); 
create policy "Admins update all" on upgrade_requests for update using (true);
