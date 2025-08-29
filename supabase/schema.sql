create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text unique not null check (length(nickname) between 3 and 24),
  display_name text,
  avatar_url text,
  created_at timestamptz default now()
);

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner uuid references auth.users(id) on delete set null,
  is_dm boolean default false,
  is_locked boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.room_members (
  room_id uuid references public.rooms(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  role text default 'member' check (role in ('coach','member')),
  joined_at timestamptz default now(),
  primary key (room_id, user_id)
);

create index if not exists profiles_nickname_idx on public.profiles (nickname);

alter table public.profiles enable row level security;
alter table public.rooms enable row level security;
alter table public.room_members enable row level security;

create policy "read all profiles" on public.profiles for select using (true);
create policy "insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "update own profile" on public.profiles for update using (auth.uid() = id);

create policy "members read rooms" on public.rooms for select using (
  exists(select 1 from public.room_members rm where rm.room_id = id and rm.user_id = auth.uid())
);
create policy "create room" on public.rooms for insert with check (owner = auth.uid());
create policy "owner update" on public.rooms for update using (owner = auth.uid());

create policy "see my memberships" on public.room_members for select using (
  user_id = auth.uid() or exists(
    select 1 from public.room_members rm2 where rm2.room_id = room_id and rm2.user_id = auth.uid()
  )
);
create policy "join self" on public.room_members for insert with check (user_id = auth.uid());
create policy "leave self" on public.room_members for delete using (user_id = auth.uid());

create or replace function public.create_or_get_dm_room(a uuid, b uuid)
returns public.rooms
language plpgsql security definer
as $$
declare r public.rooms;
begin
  if a = b then
    raise exception 'Cannot DM yourself';
  end if;

  select ro.*
    into r
  from public.rooms ro
  where ro.is_dm = true
    and ro.id in (
      select rm1.room_id from room_members rm1 where rm1.user_id = a
      intersect
      select rm2.room_id from room_members rm2 where rm2.user_id = b
    )
  limit 1;

  if r.id is not null then
    return r;
  end if;

  insert into public.rooms (name, owner, is_dm)
    values (concat('DM-', left(a::text,8), '-', left(b::text,8)), a, true)
    returning * into r;

  insert into public.room_members (room_id, user_id, role) values (r.id, a, 'coach') on conflict do nothing;
  insert into public.room_members (room_id, user_id, role) values (r.id, b, 'member') on conflict do nothing;

  return r;
end;
$$;
