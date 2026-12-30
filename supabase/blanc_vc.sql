-- Blanc voice rooms, groups and live rooms. Run once in the Supabase SQL editor (same project as blanc_remote.sql).
create table if not exists vc_groups (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  owner_hash text not null,
  created timestamptz not null default now()
);
create table if not exists vc_rooms (
  id uuid primary key default gen_random_uuid(),
  group_id uuid references vc_groups(id) on delete cascade,
  title text not null,
  topic text not null default '',
  kind text not null default 'vc' check (kind in ('vc','live')),
  official boolean not null default false,
  owner_name text not null default '',
  owner_hash text not null,
  created timestamptz not null default now(),
  last_active timestamptz not null default now()
);
alter table vc_groups enable row level security;
alter table vc_rooms enable row level security;

create or replace function vc_hash(k text) returns text language sql immutable as $$ select encode(sha256(convert_to(k,'UTF8')),'hex') $$;

create or replace function vc_create_room(p_title text, p_topic text, p_kind text, p_owner text, p_key text, p_group text default null)
returns json language plpgsql security definer set search_path = public as $$
declare g uuid; r uuid;
begin
  if length(coalesce(p_key,'')) < 16 then raise exception 'bad key'; end if;
  if p_group is not null and p_group <> '' then
    select id into g from vc_groups where code = upper(p_group);
    if g is null then raise exception 'group not found'; end if;
  end if;
  insert into vc_rooms(group_id,title,topic,kind,owner_name,owner_hash)
  values (g, left(trim(p_title),40), left(coalesce(p_topic,''),120), case when p_kind='live' then 'live' else 'vc' end, left(coalesce(p_owner,''),32), vc_hash(p_key))
  returning id into r;
  return json_build_object('id', r);
end $$;

create or replace function vc_list_rooms(p_group text default null, p_kind text default 'vc', p_official boolean default false)
returns json language plpgsql security definer set search_path = public as $$
declare g uuid;
begin
  if p_group is not null and p_group <> '' then
    select id into g from vc_groups where code = upper(p_group);
    if g is null then return '[]'::json; end if;
  end if;
  return coalesce((select json_agg(x) from (
    select id, title, topic, kind, official, owner_name as owner from vc_rooms
    where kind = coalesce(p_kind,'vc')
      and ((g is null and group_id is null) or group_id = g)
      and (not p_official or official)
      and (kind <> 'live' or last_active > now() - interval '90 seconds')
    order by official desc, created desc limit 100) x), '[]'::json);
end $$;

create or replace function vc_update_room(p_id uuid, p_key text, p_title text, p_topic text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  update vc_rooms set title = left(trim(p_title),40), topic = left(coalesce(p_topic,''),120) where id = p_id and owner_hash = vc_hash(p_key);
  return found;
end $$;

create or replace function vc_delete_room(p_id uuid, p_key text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  delete from vc_rooms where id = p_id and owner_hash = vc_hash(p_key);
  return found;
end $$;

create or replace function vc_touch(p_id uuid, p_key text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  update vc_rooms set last_active = now() where id = p_id and owner_hash = vc_hash(p_key);
  return found;
end $$;

create or replace function vc_check(p_id uuid, p_key text)
returns json language plpgsql security definer set search_path = public as $$
declare r vc_rooms;
begin
  select * into r from vc_rooms where id = p_id;
  if r.id is null then return json_build_object('exists', false); end if;
  return json_build_object('exists', true, 'kind', r.kind, 'owner', coalesce(r.owner_hash = vc_hash(p_key), false));
end $$;

create or replace function vc_create_group(p_name text, p_key text)
returns json language plpgsql security definer set search_path = public as $$
declare c text; i uuid;
begin
  if length(coalesce(p_key,'')) < 16 then raise exception 'bad key'; end if;
  loop
    c := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
    exit when not exists (select 1 from vc_groups where code = c);
  end loop;
  insert into vc_groups(code,name,owner_hash) values (c, left(trim(p_name),40), vc_hash(p_key)) returning id into i;
  return json_build_object('id', i, 'code', c);
end $$;

create or replace function vc_groups_by_code(p_codes text[])
returns json language sql security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('code', code, 'name', name)), '[]'::json)
  from vc_groups where code = any (select upper(unnest(p_codes)))
$$;

grant execute on function vc_create_room(text,text,text,text,text,text), vc_list_rooms(text,text,boolean), vc_update_room(uuid,text,text,text),
  vc_delete_room(uuid,text), vc_touch(uuid,text), vc_check(uuid,text), vc_create_group(text,text), vc_groups_by_code(text[]) to anon, authenticated;
