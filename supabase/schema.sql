-- =====================================================================
-- Wataalam Directory — Database Schema, Security Policies & Functions
-- =====================================================================
-- Run this ONCE in your Supabase project's SQL Editor
-- (Dashboard -> SQL Editor -> New Query -> paste all of this -> Run)
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. PROFILES  (one row per registered user, auto-created on signup)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on public.profiles for select
  using (true);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create a profile row whenever someone signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- ---------------------------------------------------------------------
-- 2. COMPANIES  (the core directory table)
-- ---------------------------------------------------------------------
create table if not exists public.companies (
  id bigint generated always as identity primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,

  company_name text not null,
  slug text unique,
  logo_url text,
  country text,
  sector text,

  company_overview text,
  business_objectives text,
  current_markets text,
  products_services text,
  investment_interests text,
  seeking_investment boolean not null default false,

  contact_email text,
  contact_phone text,
  website text,
  linkedin text,
  twitter text,

  verified boolean not null default false,
  status text not null default 'published' check (status in ('draft', 'published')),
  view_count integer not null default 0,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- One company profile per user account. Remove this line in the SQL
  -- editor if you later want to allow a single user to own several
  -- company listings.
  constraint one_company_per_owner unique (owner_id)
);

create index if not exists companies_sector_idx on public.companies (sector);
create index if not exists companies_country_idx on public.companies (country);
create index if not exists companies_status_idx on public.companies (status);

alter table public.companies enable row level security;

-- Anyone (including logged-out visitors) can read published companies.
-- An owner can also always read their own company, even if it's a draft.
create policy "Published companies are public"
  on public.companies for select
  using ( status = 'published' or auth.uid() = owner_id );

-- Only a logged-in user can create a company, and only as themselves.
create policy "Users can create their own company"
  on public.companies for insert
  with check ( auth.uid() = owner_id );

-- *** THIS IS THE CORE FIX ***
-- Only the owner of a company may ever update it. This is enforced by
-- Postgres itself, not by the frontend, so it can't be bypassed by
-- editing requests in the browser or calling the API directly.
create policy "Only the owner can update their company"
  on public.companies for update
  using ( auth.uid() = owner_id )
  with check ( auth.uid() = owner_id );

create policy "Only the owner can delete their company"
  on public.companies for delete
  using ( auth.uid() = owner_id );

-- Keep updated_at fresh automatically
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_companies_updated_at on public.companies;
create trigger set_companies_updated_at
  before update on public.companies
  for each row execute function public.set_updated_at();

-- Auto-generate a URL-friendly slug from the company name
create or replace function public.slugify(txt text)
returns text language sql immutable as $$
  select trim(both '-' from regexp_replace(lower(coalesce(txt, '')), '[^a-z0-9]+', '-', 'g'));
$$;

create or replace function public.set_company_slug()
returns trigger language plpgsql as $$
declare
  base_slug text;
  candidate text;
  n int := 1;
begin
  if new.slug is null or new.slug = '' or (tg_op = 'UPDATE' and old.company_name is distinct from new.company_name) then
    base_slug := public.slugify(new.company_name);
    candidate := base_slug;
    while exists (select 1 from public.companies where slug = candidate and id <> coalesce(new.id, -1)) loop
      n := n + 1;
      candidate := base_slug || '-' || n;
    end loop;
    new.slug := candidate;
  end if;
  return new;
end;
$$;

drop trigger if exists set_companies_slug on public.companies;
create trigger set_companies_slug
  before insert or update on public.companies
  for each row execute function public.set_company_slug();

-- Lets anyone increment a company's public view counter without
-- granting general UPDATE access (runs with elevated privilege, but
-- only ever touches view_count for one row).
create or replace function public.increment_company_views(company_id bigint)
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  update public.companies set view_count = view_count + 1 where id = company_id;
end;
$$;


-- ---------------------------------------------------------------------
-- 3. MATCHMAKING REQUESTS  (public "contact this company" form)
-- ---------------------------------------------------------------------
create table if not exists public.matchmaking_requests (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  requester_name text not null,
  requester_email text not null,
  message text,
  created_at timestamptz not null default now()
);

alter table public.matchmaking_requests enable row level security;

-- Anyone can send a request (this is the public contact form)
create policy "Anyone can submit a matchmaking request"
  on public.matchmaking_requests for insert
  with check ( true );

-- Only the company owner can read the leads sent to them
create policy "Owner can view their own leads"
  on public.matchmaking_requests for select
  using (
    exists (
      select 1 from public.companies
      where companies.id = matchmaking_requests.company_id
      and companies.owner_id = auth.uid()
    )
  );


-- ---------------------------------------------------------------------
-- 4. STORAGE  (company logo uploads)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('company-logos', 'company-logos', true)
on conflict (id) do nothing;

create policy "Logo images are publicly viewable"
  on storage.objects for select
  using ( bucket_id = 'company-logos' );

create policy "Users can upload their own logo"
  on storage.objects for insert
  with check ( bucket_id = 'company-logos' and auth.uid()::text = (storage.foldername(name))[1] );

create policy "Users can update their own logo"
  on storage.objects for update
  using ( bucket_id = 'company-logos' and auth.uid()::text = (storage.foldername(name))[1] );

create policy "Users can delete their own logo"
  on storage.objects for delete
  using ( bucket_id = 'company-logos' and auth.uid()::text = (storage.foldername(name))[1] );

