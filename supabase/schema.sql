-- Trip workspace schema
-- Run once in the Supabase SQL editor.
-- Then set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  avatar_url text,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  destination text not null default '',
  start_date date not null,
  end_date date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.trip_members (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null check (role in ('owner', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (trip_id, user_id)
);

create table if not exists public.trip_days (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  day_index integer not null check (day_index > 0),
  date date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (trip_id, day_index)
);

create table if not exists public.itinerary_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  day_id uuid not null references public.trip_days (id) on delete cascade,
  time text not null,
  item_type text not null check (item_type in ('transport', 'food', 'activity', 'stay', 'flight', 'other')),
  title text not null,
  location text not null default '',
  maps_url text not null default '',
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.important_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  title text not null,
  kind text not null default 'other' check (kind in ('entry', 'ticket', 'pass', 'other')),
  note text not null default '',
  url text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.attachments (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete set null,
  name text not null,
  file_path text not null,
  mime_type text not null default '',
  size_bytes bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.flights (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  airline text not null default '',
  flight_number text not null default '',
  depart_airport text not null default '',
  arrive_airport text not null default '',
  depart_at timestamptz,
  arrive_at timestamptz,
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete set null,
  action text not null,
  entity text not null,
  entity_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists trip_members_trip_idx on public.trip_members (trip_id);
create index if not exists trip_members_user_idx on public.trip_members (user_id);
create index if not exists trip_days_trip_idx on public.trip_days (trip_id);
create index if not exists itinerary_items_trip_idx on public.itinerary_items (trip_id, day_id);
create index if not exists important_items_trip_idx on public.important_items (trip_id);
create index if not exists attachments_trip_idx on public.attachments (trip_id);
create index if not exists flights_trip_idx on public.flights (trip_id);
create index if not exists activity_logs_trip_idx on public.activity_logs (trip_id, created_at desc);

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'profiles',
    'trips',
    'trip_members',
    'trip_days',
    'itinerary_items',
    'important_items',
    'attachments',
    'flights',
    'activity_logs'
  ]
  loop
    execute format('drop trigger if exists set_updated_at on public.%I', table_name);
    execute format(
      'create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      table_name
    );
  end loop;
end $$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), split_part(coalesce(new.email, '旅伴'), '@', 1))
  )
  on conflict (id) do update
    set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_trip_member(tid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.trip_members
    where trip_id = tid and user_id = auth.uid()
  );
$$;

create or replace function public.is_trip_owner(tid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.trips
    where id = tid and owner_id = auth.uid()
  );
$$;

create or replace function public.can_edit_trip(tid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_trip_owner(tid)
    or exists (
      select 1 from public.trip_members
      where trip_id = tid
        and user_id = auth.uid()
        and role in ('owner', 'editor')
    );
$$;

create or replace function public.join_trip(tid uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'login required';
  end if;

  if not exists (select 1 from public.trips where id = tid) then
    raise exception 'trip not found';
  end if;

  insert into public.profiles (id, email, display_name)
  select id, email, split_part(coalesce(email, '旅伴'), '@', 1)
  from auth.users
  where id = auth.uid()
  on conflict (id) do nothing;

  insert into public.trip_members (trip_id, user_id, role)
  values (tid, auth.uid(), 'editor')
  on conflict (trip_id, user_id) do nothing;
end;
$$;

grant execute on function public.is_trip_member(uuid) to authenticated;
grant execute on function public.is_trip_owner(uuid) to authenticated;
grant execute on function public.can_edit_trip(uuid) to authenticated;
grant execute on function public.join_trip(uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.trips enable row level security;
alter table public.trip_members enable row level security;
alter table public.trip_days enable row level security;
alter table public.itinerary_items enable row level security;
alter table public.important_items enable row level security;
alter table public.attachments enable row level security;
alter table public.flights enable row level security;
alter table public.activity_logs enable row level security;

drop policy if exists "profiles readable" on public.profiles;
create policy "profiles readable" on public.profiles
  for select to authenticated using (true);

drop policy if exists "insert own profile" on public.profiles;
create policy "insert own profile" on public.profiles
  for insert to authenticated with check (id = auth.uid());

drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "owner creates trip" on public.trips;
create policy "owner creates trip" on public.trips
  for insert to authenticated with check (owner_id = auth.uid());

drop policy if exists "members read trips" on public.trips;
create policy "members read trips" on public.trips
  for select to authenticated
  using (owner_id = auth.uid() or public.is_trip_member(id));

drop policy if exists "editors update trips" on public.trips;
create policy "editors update trips" on public.trips
  for update to authenticated
  using (public.can_edit_trip(id))
  with check (public.can_edit_trip(id));

drop policy if exists "owner deletes trip" on public.trips;
create policy "owner deletes trip" on public.trips
  for delete to authenticated using (public.is_trip_owner(id));

drop policy if exists "members read membership" on public.trip_members;
create policy "members read membership" on public.trip_members
  for select to authenticated
  using (user_id = auth.uid() or public.is_trip_member(trip_id));

drop policy if exists "owner adds self" on public.trip_members;
create policy "owner adds self" on public.trip_members
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and role = 'owner'
    and exists (
      select 1 from public.trips
      where id = trip_id and owner_id = auth.uid()
    )
  );

drop policy if exists "join as editor" on public.trip_members;
create policy "join as editor" on public.trip_members
  for insert to authenticated
  with check (user_id = auth.uid() and role = 'editor');

drop policy if exists "owner updates roles" on public.trip_members;
create policy "owner updates roles" on public.trip_members
  for update to authenticated
  using (public.is_trip_owner(trip_id))
  with check (public.is_trip_owner(trip_id));

drop policy if exists "remove member" on public.trip_members;
create policy "remove member" on public.trip_members
  for delete to authenticated
  using (user_id = auth.uid() or public.is_trip_owner(trip_id));

drop policy if exists "members read days" on public.trip_days;
create policy "members read days" on public.trip_days
  for select to authenticated using (public.is_trip_member(trip_id) or public.is_trip_owner(trip_id));

drop policy if exists "editors write days" on public.trip_days;
create policy "editors write days" on public.trip_days
  for insert to authenticated with check (public.can_edit_trip(trip_id));

drop policy if exists "editors update days" on public.trip_days;
create policy "editors update days" on public.trip_days
  for update to authenticated
  using (public.can_edit_trip(trip_id))
  with check (public.can_edit_trip(trip_id));

drop policy if exists "editors delete days" on public.trip_days;
create policy "editors delete days" on public.trip_days
  for delete to authenticated using (public.can_edit_trip(trip_id));

drop policy if exists "members read items" on public.itinerary_items;
create policy "members read items" on public.itinerary_items
  for select to authenticated using (public.is_trip_member(trip_id) or public.is_trip_owner(trip_id));

drop policy if exists "editors insert items" on public.itinerary_items;
create policy "editors insert items" on public.itinerary_items
  for insert to authenticated with check (public.can_edit_trip(trip_id));

drop policy if exists "editors update items" on public.itinerary_items;
create policy "editors update items" on public.itinerary_items
  for update to authenticated
  using (public.can_edit_trip(trip_id))
  with check (public.can_edit_trip(trip_id));

drop policy if exists "editors delete items" on public.itinerary_items;
create policy "editors delete items" on public.itinerary_items
  for delete to authenticated using (public.can_edit_trip(trip_id));

drop policy if exists "members read important" on public.important_items;
create policy "members read important" on public.important_items
  for select to authenticated using (public.is_trip_member(trip_id) or public.is_trip_owner(trip_id));

drop policy if exists "editors insert important" on public.important_items;
create policy "editors insert important" on public.important_items
  for insert to authenticated with check (public.can_edit_trip(trip_id));

drop policy if exists "editors update important" on public.important_items;
create policy "editors update important" on public.important_items
  for update to authenticated
  using (public.can_edit_trip(trip_id))
  with check (public.can_edit_trip(trip_id));

drop policy if exists "editors delete important" on public.important_items;
create policy "editors delete important" on public.important_items
  for delete to authenticated using (public.can_edit_trip(trip_id));

drop policy if exists "members read attachments" on public.attachments;
create policy "members read attachments" on public.attachments
  for select to authenticated using (public.is_trip_member(trip_id) or public.is_trip_owner(trip_id));

drop policy if exists "editors insert attachments" on public.attachments;
create policy "editors insert attachments" on public.attachments
  for insert to authenticated with check (public.can_edit_trip(trip_id));

drop policy if exists "editors update attachments" on public.attachments;
create policy "editors update attachments" on public.attachments
  for update to authenticated
  using (public.can_edit_trip(trip_id))
  with check (public.can_edit_trip(trip_id));

drop policy if exists "editors delete attachments" on public.attachments;
create policy "editors delete attachments" on public.attachments
  for delete to authenticated using (public.can_edit_trip(trip_id));

drop policy if exists "members read flights" on public.flights;
create policy "members read flights" on public.flights
  for select to authenticated using (public.is_trip_member(trip_id) or public.is_trip_owner(trip_id));

drop policy if exists "editors insert flights" on public.flights;
create policy "editors insert flights" on public.flights
  for insert to authenticated with check (public.can_edit_trip(trip_id));

drop policy if exists "editors update flights" on public.flights;
create policy "editors update flights" on public.flights
  for update to authenticated
  using (public.can_edit_trip(trip_id))
  with check (public.can_edit_trip(trip_id));

drop policy if exists "editors delete flights" on public.flights;
create policy "editors delete flights" on public.flights
  for delete to authenticated using (public.can_edit_trip(trip_id));

drop policy if exists "members read logs" on public.activity_logs;
create policy "members read logs" on public.activity_logs
  for select to authenticated using (public.is_trip_member(trip_id) or public.is_trip_owner(trip_id));

drop policy if exists "members write logs" on public.activity_logs;
create policy "members write logs" on public.activity_logs
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and (public.is_trip_member(trip_id) or public.is_trip_owner(trip_id))
  );

alter table public.trip_members replica identity full;
alter table public.itinerary_items replica identity full;
alter table public.important_items replica identity full;
alter table public.attachments replica identity full;
alter table public.flights replica identity full;

do $$
declare
  realtime_table text;
begin
  foreach realtime_table in array array[
    'itinerary_items',
    'important_items',
    'attachments',
    'flights',
    'trip_members'
  ]
  loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', realtime_table);
    exception
      when duplicate_object then null;
    end;
  end loop;
end $$;

insert into storage.buckets (id, name, public, file_size_limit)
values ('trip-attachments', 'trip-attachments', false, 8388608)
on conflict (id) do update set file_size_limit = excluded.file_size_limit;

drop policy if exists "members read trip files" on storage.objects;
create policy "members read trip files" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'trip-attachments'
    and public.is_trip_member(((storage.foldername(name))[1])::uuid)
  );

drop policy if exists "editors upload trip files" on storage.objects;
create policy "editors upload trip files" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'trip-attachments'
    and public.can_edit_trip(((storage.foldername(name))[1])::uuid)
    and (storage.foldername(name))[2] = auth.uid()::text
  );

drop policy if exists "editors delete own trip files" on storage.objects;
create policy "editors delete own trip files" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'trip-attachments'
    and (storage.foldername(name))[2] = auth.uid()::text
  );
