
-- 1. PROFILES (Users)
create table profiles (
  id uuid references auth.users on delete cascade not null primary key,
  full_name text,
  email text,
  avatar_url text,
  -- Tiers: 'free', 'starter' (290 LYD), 'pro' (595 LYD), 'agency' (1490 LYD)
  subscription_tier text default 'free', 
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. SITES (Websites) 
create table sites ( 
    id uuid default uuid_generate_v4() primary key, 
    user_id uuid references profiles(id) on delete cascade not null, 
    name text not null, 
    subdomain text unique not null, 
    custom_domain text unique, 
    settings jsonb default '{}'::jsonb, 
    is_published boolean default false, 
    created_at timestamp with time zone default timezone('utc'::text, now()) not null 
);

-- 3. PAGES (Editor Content) 
create table pages ( 
    id uuid default uuid_generate_v4() primary key, 
    site_id uuid references sites(id) on delete cascade not null, 
    name text not null, 
    slug text not null, -- e.g. 'home', 'about' 
    content_elements jsonb default '[]'::jsonb, -- The JSON from the editor 
    is_home boolean default false 
);

-- 4. SECURITY (RLS Policies) 
alter table profiles enable row level security; 
alter table sites enable row level security; 
alter table pages enable row level security;

-- Allow users to see ONLY their own data 
create policy "Users view own profile" on profiles for select using (auth.uid() = id); 
create policy "Users update own profile" on profiles for update using (auth.uid() = id);

create policy "Users view own sites" on sites for select using (auth.uid() = user_id); 
create policy "Users insert own sites" on sites for insert with check (auth.uid() = user_id); 
create policy "Users update own sites" on sites for update using (auth.uid() = user_id); 
create policy "Users delete own sites" on sites for delete using (auth.uid() = user_id);

-- 5. Auto-Profile Trigger
create or replace function public.handle_new_user() 
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
