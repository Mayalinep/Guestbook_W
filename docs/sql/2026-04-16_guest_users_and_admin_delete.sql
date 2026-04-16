-- Migration: guest account recovery (first_name + pin) and admin soft-delete support.
-- Run this script in Supabase SQL editor.

create extension if not exists pgcrypto;

create table if not exists public.guest_users (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  first_name_normalized text not null,
  pin_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint guest_users_first_name_normalized_len check (char_length(first_name_normalized) between 2 and 80),
  constraint guest_users_pin_hash_len check (char_length(pin_hash) >= 20)
);

create index if not exists guest_users_first_name_normalized_idx
  on public.guest_users (first_name_normalized);

-- Keep row-level security enabled; guest identity actions should go through server API routes.
alter table public.guest_users enable row level security;

-- Optional but useful for admin audit/readability.
alter table public.posts
  add column if not exists deleted_at timestamptz,
  add column if not exists deleted_by_admin boolean not null default false;

-- Extend status domain to allow soft-deletion while preserving historical rows.
do $$
begin
  if exists (
    select 1
    from information_schema.table_constraints
    where constraint_schema = 'public'
      and table_name = 'posts'
      and constraint_name = 'posts_status_check'
  ) then
    alter table public.posts drop constraint posts_status_check;
  end if;
end $$;

alter table public.posts
  add constraint posts_status_check
  check (status in ('pending', 'validated', 'rejected', 'archived'));
