-- Shared Bloom: shared garden data and narrowly scoped public interactions.
create table if not exists public.gardens (
  id text primary key,
  name text not null default 'My Little Garden',
  locked boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.garden_items (
  id text primary key,
  garden_id text not null references public.gardens(id) on delete cascade,
  island_index integer not null default 0,
  item_type text not null check (char_length(item_type) between 1 and 60),
  category text not null check (category in ('flower','accessory')),
  color_hex text not null check (color_hex ~ '^#[0-9A-Fa-f]{6}$'),
  x double precision not null check (x between -4.5 and 4.5),
  z double precision not null check (z between -4.5 and 4.5),
  rotation_y double precision not null default 0,
  growth_stage integer not null default 0 check (growth_stage between 0 and 3),
  water_count integer not null default 0 check (water_count >= 0),
  mutation_type text not null default 'none' check (mutation_type in ('none','golden','rainbow','bioluminescent')),
  reactions_count integer not null default 0 check (reactions_count >= 0),
  hearts integer not null default 0 check (hearts >= 0),
  sparkles integer not null default 0 check (sparkles >= 0),
  contributor_name text not null check (char_length(contributor_name) between 1 and 32),
  note text not null default '' check (char_length(note) <= 140),
  created_at timestamptz not null default now()
);

insert into public.gardens (id, name) values ('shared-bloom', 'My Little Garden') on conflict (id) do nothing;

alter table public.gardens enable row level security;
alter table public.garden_items enable row level security;

drop policy if exists "Anyone can read the shared garden" on public.gardens;
create policy "Anyone can read the shared garden" on public.gardens for select to anon, authenticated using (id = 'shared-bloom');
drop policy if exists "Anyone can read garden items" on public.garden_items;
create policy "Anyone can read garden items" on public.garden_items for select to anon, authenticated using (garden_id = 'shared-bloom');
drop policy if exists "Visitors can add garden items while open" on public.garden_items;
create policy "Visitors can add garden items while open" on public.garden_items for insert to anon, authenticated with check (
  garden_id = 'shared-bloom'
  and exists (select 1 from public.gardens g where g.id = garden_id and g.locked = false)
);

-- Reactions and watering are RPCs so visitors cannot directly edit arbitrary item fields.
create or replace function public.water_garden_item(item_id text)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.garden_items
  set water_count = water_count + 1,
      growth_stage = least(3, case when water_count + 1 >= 4 then 3 when water_count + 1 >= 2 then 2 else 1 end)
  where id = item_id and garden_id = 'shared-bloom' and category = 'flower';
end; $$;

create or replace function public.react_to_garden_item(item_id text, reaction_type text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if reaction_type not in ('heart','sparkle') then raise exception 'Invalid reaction'; end if;
  update public.garden_items
  set hearts = hearts + case when reaction_type = 'heart' then 1 else 0 end,
      sparkles = sparkles + case when reaction_type = 'sparkle' then 1 else 0 end,
      reactions_count = reactions_count + 1
  where id = item_id and garden_id = 'shared-bloom';
end; $$;

revoke all on function public.water_garden_item(text) from public;
grant execute on function public.water_garden_item(text) to anon, authenticated;
revoke all on function public.react_to_garden_item(text,text) from public;
grant execute on function public.react_to_garden_item(text,text) to anon, authenticated;

grant select on public.gardens, public.garden_items to anon, authenticated;
grant insert on public.garden_items to anon, authenticated;

-- Enable Realtime updates for both tables.
do $$ begin
  alter publication supabase_realtime add table public.gardens;
exception when duplicate_object then null;
end $$;
do $$ begin
  alter publication supabase_realtime add table public.garden_items;
exception when duplicate_object then null;
end $$;
