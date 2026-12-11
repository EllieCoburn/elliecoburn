-- Ellie Coburn Photography: bookings
create extension if not exists pgcrypto;

create table if not exists bookings (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  offering_id       text not null,
  date              text,            -- YYYY-MM-DD, San Diego local
  time              text,            -- HH:MM, San Diego local
  due_month         text,            -- YYYY-MM, births only
  slot_key          text not null,   -- what this booking occupies, e.g. 2026-05-02:evening
  status            text not null check (status in ('held','requested','confirmed','expired','cancelled')),
  hold_expires_at   timestamptz,
  first_name        text not null,
  last_name         text not null,
  email             text not null,
  phone             text,
  location          text,
  notes             text,
  retainer_cents    integer not null default 0,
  stripe_session_id text
);

-- Two people can't hold the same slot at once.
create unique index if not exists bookings_live_slot
  on bookings (slot_key)
  where status in ('held','requested','confirmed');

create index if not exists bookings_date on bookings (date);
create index if not exists bookings_due_month on bookings (due_month);

create table if not exists blackouts (
  date text primary key,
  note text
);
