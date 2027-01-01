-- 반 랭킹. bandrun.sql 다음에 적용한다. 접근은 br_class* 함수로만 한다.
create table public.br_classes (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references public.br_profiles (id) on delete cascade,
  name text not null check (name ~ '^[가-힣A-Za-z0-9 _-]{1,20}$' and name = btrim(name)),
  code text not null unique,
  created_at timestamptz not null default now()
);
create index br_classes_owner on public.br_classes (owner);
create table public.br_members (
  class_id uuid not null references public.br_classes (id) on delete cascade,
  user_id uuid not null references public.br_profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (class_id, user_id)
);
create index br_members_user on public.br_members (user_id);
alter table public.br_classes enable row level security;
alter table public.br_members enable row level security;
revoke all on public.br_classes, public.br_members from anon, authenticated;

-- 헷갈리는 글자를 뺀 31자 중 6자리
create function public.br_class_code() returns text language sql volatile set search_path = '' as
$$ select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + (('x' || substr(h, 1 + g * 4, 4))::bit(16)::int % 31), 1), '')
   from (select replace(gen_random_uuid()::text, '-', '') as h) u, unnest(array[0, 1, 2, 5, 6, 7]) g $$;

create function public.br_classes() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'mine', c.owner = auth.uid(),
    'code', case when c.owner = auth.uid() then c.code end,
    'n', (select count(*) from public.br_members x where x.class_id = c.id)) order by m.joined_at), '[]')
  from public.br_members m join public.br_classes c on c.id = m.class_id where m.user_id = auth.uid() $$;

create function public.br_class_create(p_name text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_name text := btrim(regexp_replace(p_name, '\s+', ' ', 'g'));
begin
  perform 1 from public.br_profiles where id = auth.uid() for update;
  if not found then return jsonb_build_object('status', 'nick'); end if;
  if v_name is null or v_name !~ '^[가-힣A-Za-z0-9 _-]{1,20}$' then return jsonb_build_object('status', 'format'); end if;
  if (select count(*) from public.br_members where user_id = auth.uid()) >= 10 then return jsonb_build_object('status', 'many'); end if;
  insert into public.br_classes (owner, name, code) values (auth.uid(), v_name, public.br_class_code()) returning id into v_id;
  insert into public.br_members (class_id, user_id) values (v_id, auth.uid());
  return jsonb_build_object('status', 'ok', 'id', v_id);
end $$;

-- p_go가 false면 들어가지 않고 반 이름만 알려준다
create function public.br_class_join(p_code text, p_go boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c public.br_classes;
begin
  perform 1 from public.br_profiles where id = auth.uid() for update;
  if not found then return jsonb_build_object('status', 'nick'); end if;
  select * into c from public.br_classes where code = upper(p_code) for update;
  if not found then return jsonb_build_object('status', 'none'); end if;
  if exists (select 1 from public.br_members where class_id = c.id and user_id = auth.uid()) then
    return jsonb_build_object('status', 'in', 'id', c.id, 'name', c.name); end if;
  if p_go is not true then return jsonb_build_object('status', 'ask', 'name', c.name); end if;
  if (select count(*) from public.br_members where user_id = auth.uid()) >= 10 then return jsonb_build_object('status', 'many'); end if;
  if (select count(*) from public.br_members where class_id = c.id) >= 100 then return jsonb_build_object('status', 'full'); end if;
  insert into public.br_members (class_id, user_id) values (c.id, auth.uid());
  return jsonb_build_object('status', 'ok', 'id', c.id, 'name', c.name);
end $$;

-- 만든 사람이 나가면 반이 없어진다
create function public.br_class_leave(p_class uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.br_classes where id = p_class and owner = auth.uid();
  delete from public.br_members where class_id = p_class and user_id = auth.uid();
end $$;

-- 내보낸 사람이 같은 링크로 돌아오지 못하게 코드도 바꾼다
create function public.br_class_kick(p_class uuid, p_nick text) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  delete from public.br_members m using public.br_classes c, public.br_profiles b
    where c.id = p_class and c.owner = auth.uid() and m.class_id = c.id and m.user_id = b.id and b.nick = p_nick and b.id <> c.owner;
  if not found then return false; end if;
  update public.br_classes set code = public.br_class_code() where id = p_class;
  return true;
end $$;

-- 반 사람만 볼 수 있다. 연습 횟수, 시간, 정확도와 기록이 없는 사람은 만든 사람에게만 준다.
create function public.br_class_board(p_class uuid, p_metric text, p_week boolean)
returns table (pos bigint, nick text, val bigint, me boolean, runs bigint, mins bigint, acc bigint)
language sql stable security definer set search_path = '' as $$
  with c as (select k.id, k.owner = auth.uid() as boss from public.br_classes k join public.br_members x on x.class_id = k.id and x.user_id = auth.uid() where k.id = p_class),
  s as (
    select m.user_id, c.boss, count(r.id) as n, round(coalesce(sum(r.dur), 0) / 60)::bigint as mins, round(avg(r.acc))::bigint as acc,
      coalesce(case when p_metric = 'xp' then sum(r.xp) else max(r.wpm) filter (where r.kind in ('r','e','v') and r.acc >= 90 and r.dur >= 20) end, 0)::bigint as v
    from c join public.br_members m on m.class_id = c.id
    left join public.br_runs r on r.user_id = m.user_id and (not coalesce(p_week, true) or r.created_at >= public.br_week())
    group by m.user_id, c.boss)
  select case when s.v > 0 then rank() over (order by s.v desc) end, b.nick, nullif(s.v, 0), s.user_id = auth.uid(),
    case when s.boss then s.n end, case when s.boss then s.mins end, case when s.boss then s.acc end
  from s join public.br_profiles b on b.id = s.user_id
  where s.v > 0 or s.boss or s.user_id = auth.uid() order by s.v desc, b.nick $$;

revoke execute on function public.br_class_code(), public.br_classes(), public.br_class_create(text), public.br_class_join(text,boolean), public.br_class_leave(uuid), public.br_class_kick(uuid,text), public.br_class_board(uuid,text,boolean) from public, anon, authenticated;
grant execute on function public.br_classes(), public.br_class_create(text), public.br_class_join(text,boolean), public.br_class_leave(uuid), public.br_class_kick(uuid,text), public.br_class_board(uuid,text,boolean) to authenticated;
