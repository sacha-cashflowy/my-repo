create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public."user" (
  id text primary key,
  name text not null,
  email text not null unique,
  email_verified boolean not null default false,
  image text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.session (
  id text primary key,
  expires_at timestamptz not null,
  token text not null unique,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  ip_address text,
  user_agent text,
  user_id text not null references public."user"(id) on delete cascade
);

create table if not exists public.account (
  id text primary key,
  account_id text not null,
  provider_id text not null,
  user_id text not null references public."user"(id) on delete cascade,
  access_token text,
  refresh_token text,
  id_token text,
  access_token_expires_at timestamptz,
  refresh_token_expires_at timestamptz,
  scope text,
  password text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists account_provider_account_idx on public.account(provider_id, account_id);

create table if not exists public.verification (
  id text primary key,
  identifier text not null,
  value text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.profiles (
  id text primary key references public."user"(id) on delete cascade,
  full_name text,
  avatar_url text,
  email text,
  default_organization_id uuid,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_by text not null references public."user"(id) on delete restrict,
  sandbox_quota integer not null default 1000,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.organization_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id text references public."user"(id) on delete cascade,
  invited_email text,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  status text not null default 'active' check (status in ('active', 'invited')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists organization_members_active_user_idx on public.organization_members(organization_id, user_id) where user_id is not null;
create unique index if not exists organization_members_invited_email_idx on public.organization_members(organization_id, invited_email) where invited_email is not null;

create table if not exists public.api_keys (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  created_by text not null references public."user"(id) on delete restrict,
  name text not null,
  key_prefix text not null,
  key_hash text not null unique,
  last_used_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null unique references public.organizations(id) on delete cascade,
  plan text not null default 'sandbox' check (plan in ('sandbox', 'growth', 'scale', 'enterprise')),
  status text not null default 'sandbox',
  stripe_customer_id text,
  stripe_subscription_id text,
  stripe_price_id text,
  included_transactions integer not null default 1000,
  member_limit integer not null default 1,
  sandbox_quota integer not null default 1000,
  current_period_start timestamptz,
  current_period_end timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.enrichment_runs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  created_by text references public."user"(id) on delete set null,
  source text not null check (source in ('api', 'csv')),
  input_count integer not null,
  success_count integer not null default 0,
  failure_count integer not null default 0,
  request_ip text,
  status text not null default 'processing',
  metadata jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.enrichment_items (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  run_id uuid not null references public.enrichment_runs(id) on delete cascade,
  input jsonb not null,
  normalized_key text not null,
  merchant_name text,
  merchant_domain text,
  logo_url text,
  category text not null,
  subcategory text not null,
  confidence numeric(5,4) not null,
  source text not null check (source in ('rule', 'ai', 'cache')),
  status text not null check (status in ('ok', 'needs_review')),
  error text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.usage_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  run_id uuid references public.enrichment_runs(id) on delete set null,
  api_key_id uuid references public.api_keys(id) on delete set null,
  source text not null check (source in ('api', 'csv', 'demo')),
  quantity integer not null check (quantity >= 0),
  event_type text not null default 'enrichment' check (event_type in ('enrichment')),
  metadata jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.merchant_cache (
  id uuid primary key default gen_random_uuid(),
  normalized_key text not null unique,
  merchant_name text not null,
  merchant_domain text,
  logo_url text,
  category text not null,
  subcategory text not null,
  confidence numeric(5,4) not null,
  source text not null check (source in ('rule', 'ai', 'cache')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.merchant_overrides (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  normalized_key text not null,
  merchant_name text not null,
  merchant_domain text,
  logo_url text,
  category text not null,
  subcategory text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (organization_id, normalized_key)
);

create table if not exists public.category_taxonomy (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  subcategory text not null,
  description text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (category, subcategory)
);

create table if not exists public.audit_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  actor_user_id text references public."user"(id) on delete set null,
  action text not null,
  target_type text not null,
  target_id text,
  details jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists enrichment_runs_org_created_idx on public.enrichment_runs(organization_id, created_at desc);
create index if not exists enrichment_items_org_created_idx on public.enrichment_items(organization_id, created_at desc);
create index if not exists usage_events_org_created_idx on public.usage_events(organization_id, created_at desc);
create index if not exists merchant_overrides_org_key_idx on public.merchant_overrides(organization_id, normalized_key);

create trigger set_user_updated_at before update on public."user" for each row execute procedure public.set_updated_at();
create trigger set_session_updated_at before update on public.session for each row execute procedure public.set_updated_at();
create trigger set_account_updated_at before update on public.account for each row execute procedure public.set_updated_at();
create trigger set_verification_updated_at before update on public.verification for each row execute procedure public.set_updated_at();
create trigger set_profiles_updated_at before update on public.profiles for each row execute procedure public.set_updated_at();
create trigger set_organizations_updated_at before update on public.organizations for each row execute procedure public.set_updated_at();
create trigger set_organization_members_updated_at before update on public.organization_members for each row execute procedure public.set_updated_at();
create trigger set_api_keys_updated_at before update on public.api_keys for each row execute procedure public.set_updated_at();
create trigger set_subscriptions_updated_at before update on public.subscriptions for each row execute procedure public.set_updated_at();
create trigger set_enrichment_runs_updated_at before update on public.enrichment_runs for each row execute procedure public.set_updated_at();
create trigger set_enrichment_items_updated_at before update on public.enrichment_items for each row execute procedure public.set_updated_at();
create trigger set_usage_events_updated_at before update on public.usage_events for each row execute procedure public.set_updated_at();
create trigger set_merchant_cache_updated_at before update on public.merchant_cache for each row execute procedure public.set_updated_at();
create trigger set_merchant_overrides_updated_at before update on public.merchant_overrides for each row execute procedure public.set_updated_at();
create trigger set_category_taxonomy_updated_at before update on public.category_taxonomy for each row execute procedure public.set_updated_at();
create trigger set_audit_events_updated_at before update on public.audit_events for each row execute procedure public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.api_keys enable row level security;
alter table public.subscriptions enable row level security;
alter table public.enrichment_runs enable row level security;
alter table public.enrichment_items enable row level security;
alter table public.usage_events enable row level security;
alter table public.merchant_cache enable row level security;
alter table public.merchant_overrides enable row level security;
alter table public.category_taxonomy enable row level security;
alter table public.audit_events enable row level security;

insert into public.category_taxonomy (category, subcategory, description)
values
  ('food_drink', 'groceries', 'Supermarkets and grocery stores.'),
  ('food_drink', 'restaurants', 'Restaurants and takeaway.'),
  ('food_drink', 'coffee', 'Coffee shops and cafes.'),
  ('food_drink', 'bars', 'Bars and nightlife venues.'),
  ('transport', 'fuel', 'Fuel stations and EV charging.'),
  ('transport', 'parking', 'Parking operators and meters.'),
  ('transport', 'tolls', 'Road tolls and bridge fees.'),
  ('transport', 'transit', 'Public transit operators.'),
  ('transport', 'rideshare', 'Taxi and rideshare services.'),
  ('travel', 'flights', 'Airlines and flight booking.'),
  ('travel', 'hotels', 'Hotels and short stays.'),
  ('travel', 'car_rental', 'Car rental and mobility hire.'),
  ('shopping', 'retail', 'General retail stores.'),
  ('shopping', 'ecommerce', 'Online marketplaces and web merchants.'),
  ('shopping', 'electronics', 'Consumer electronics and gadgets.'),
  ('shopping', 'clothing', 'Fashion and apparel merchants.'),
  ('shopping', 'home_goods', 'Furniture and household goods.'),
  ('entertainment', 'streaming', 'Video and music streaming.'),
  ('entertainment', 'gaming', 'Gaming and in-app game purchases.'),
  ('entertainment', 'events', 'Cinema, tickets, and live events.'),
  ('utilities', 'electricity', 'Electric utility providers.'),
  ('utilities', 'water', 'Water providers.'),
  ('utilities', 'internet', 'Internet service providers.'),
  ('utilities', 'telecom', 'Mobile and telecom providers.'),
  ('housing', 'rent', 'Rent and lease payments.'),
  ('housing', 'mortgage', 'Mortgage payments.'),
  ('housing', 'maintenance', 'Home maintenance and repairs.'),
  ('health', 'pharmacy', 'Pharmacies and medication.'),
  ('health', 'medical', 'Medical services and clinics.'),
  ('health', 'fitness', 'Gyms and fitness memberships.'),
  ('finance', 'bank_fees', 'Account fees and overdrafts.'),
  ('finance', 'insurance', 'Insurance providers.'),
  ('finance', 'taxes', 'Tax payments and government collections.'),
  ('finance', 'investments', 'Brokerages and investment transfers.'),
  ('services', 'software', 'B2B and consumer software subscriptions.'),
  ('services', 'subscriptions', 'Recurring general subscriptions.'),
  ('services', 'professional_services', 'Consultants and agencies.'),
  ('services', 'education', 'Schools and online learning.'),
  ('income', 'payroll', 'Salary and payroll credits.'),
  ('income', 'refunds', 'Merchant refunds.'),
  ('income', 'reimbursements', 'Expense reimbursements.'),
  ('transfers', 'cash_withdrawal', 'ATM and cash withdrawals.'),
  ('transfers', 'p2p', 'Peer-to-peer transfers.'),
  ('transfers', 'internal_transfer', 'Transfers between owned accounts.'),
  ('uncategorized', 'uncategorized', 'Fallback when no category is certain.')
on conflict (category, subcategory) do nothing;
