create table if not exists funnel_submissions (
  id uuid default gen_random_uuid() primary key,
  funnel_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('lead', 'sale')),
  customer_data jsonb default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table funnel_submissions enable row level security;

create policy "Owners can view their own submissions"
  on funnel_submissions for select
  using (auth.uid() = user_id);
