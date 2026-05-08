
-- Roles enum + table for admin
create type public.app_role as enum ('admin', 'moderator', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  )
$$;

create policy "users can view own roles" on public.user_roles
  for select to authenticated using (auth.uid() = user_id);

-- Partner status enum
create type public.partner_status as enum ('pending','verified','active','inactive');
create type public.partner_role as enum ('Partner','Supplier');

-- Partners (custom auth via phone + PIN)
create table public.partners (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null unique,
  pin_hash text not null,
  role partner_role not null default 'Partner',
  location text not null,
  status partner_status not null default 'pending',
  bank_name text,
  account_name text,
  account_number text,
  total_submissions integer not null default 0,
  total_closed_deals integer not null default 0,
  last_login_at timestamptz,
  last_submission_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.partners enable row level security;
create policy "admins manage partners" on public.partners
  for all to authenticated
  using (public.has_role(auth.uid(),'admin'))
  with check (public.has_role(auth.uid(),'admin'));

-- Leads
create type public.submission_status as enum ('new','contacted','in_progress','closed');
create type public.lead_need as enum ('Service','Property');

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners(id) on delete cascade,
  client_name text not null,
  client_phone text not null unique,
  need lead_need not null,
  location text not null,
  status submission_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.leads enable row level security;
create policy "admins manage leads" on public.leads
  for all to authenticated
  using (public.has_role(auth.uid(),'admin'))
  with check (public.has_role(auth.uid(),'admin'));

-- Properties
create table public.properties (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners(id) on delete cascade,
  property_type text not null,
  location text not null,
  price numeric not null,
  description text not null,
  commission text,
  image_urls text[] not null default '{}',
  status submission_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.properties enable row level security;
create policy "admins manage properties" on public.properties
  for all to authenticated
  using (public.has_role(auth.uid(),'admin'))
  with check (public.has_role(auth.uid(),'admin'));

-- Deals
create type public.deal_source as enum ('lead','property');
create table public.deals (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners(id) on delete cascade,
  source deal_source not null,
  source_id uuid not null,
  status submission_status not null default 'new',
  deal_value numeric,
  total_commission numeric,
  partner_share numeric,
  company_share numeric,
  paid boolean not null default false,
  paid_amount numeric not null default 0,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.deals enable row level security;
create policy "admins manage deals" on public.deals
  for all to authenticated
  using (public.has_role(auth.uid(),'admin'))
  with check (public.has_role(auth.uid(),'admin'));

-- updated_at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

create trigger trg_partners_updated before update on public.partners
  for each row execute function public.set_updated_at();
create trigger trg_leads_updated before update on public.leads
  for each row execute function public.set_updated_at();
create trigger trg_properties_updated before update on public.properties
  for each row execute function public.set_updated_at();
create trigger trg_deals_updated before update on public.deals
  for each row execute function public.set_updated_at();

-- Storage bucket for property images
insert into storage.buckets (id, name, public) values ('property-images','property-images', true);

create policy "public read property images" on storage.objects
  for select using (bucket_id = 'property-images');
