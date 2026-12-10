create extension if not exists pgcrypto;
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(), full_name text not null,
  email text not null, phone text not null, city text not null,
  date_of_birth date not null, gender text not null check (gender in ('male','female')),
  consent boolean not null default false, consented_at timestamptz,
  source text default '2026-energy-blueprint', created_at timestamptz not null default now()
);
create index if not exists leads_created_at_idx on public.leads(created_at desc);
create index if not exists leads_email_idx on public.leads(lower(email));
create table if not exists public.energy_reports (
  id uuid primary key default gen_random_uuid(), lead_id uuid not null references public.leads(id) on delete cascade,
  personal_energy_number int not null check (personal_energy_number between 1 and 9),
  profile_number int not null check (profile_number between 1 and 9),
  birth_range_start date not null, birth_range_end date not null,
  report_year int not null default 2026, success_direction text not null,
  health_direction text not null, relationship_direction text not null, wisdom_direction text not null,
  annual_star text not null, annual_colour text not null, annual_keyword text not null,
  pdf_storage_path text, email_status text not null default 'pending',
  created_at timestamptz not null default now()
);
create index if not exists energy_reports_created_at_idx on public.energy_reports(created_at desc);

-- Private bucket for generated reports. The service role performs uploads.
insert into storage.buckets (id,name,public) values ('energy-reports','energy-reports',false)
on conflict (id) do nothing;

-- No anonymous direct table access. API routes use the server-only service role key.
alter table public.leads enable row level security;
alter table public.energy_reports enable row level security;
revoke all on public.leads from anon, authenticated;
revoke all on public.energy_reports from anon, authenticated;
