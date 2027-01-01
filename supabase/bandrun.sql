-- 밴드런 로그인·랭킹. 모든 접근은 br_* 함수로만 하고 테이블은 직접 열지 않는다.
create table public.br_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nick text not null check (nick ~ '^[가-힣A-Za-z0-9_]{2,12}$'),
  created_at timestamptz not null default now()
);
create unique index br_profiles_nick on public.br_profiles (lower(nick));
create table public.br_saves (
  id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null check (octet_length(data::text) < 200000),
  updated_at timestamptz not null default now()
);
create table public.br_runs (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.br_profiles (id) on delete cascade,
  kind text not null check (kind in ('r','e','v','c','d')),
  wpm int not null, acc int not null, xp int not null, dur numeric not null,
  created_at timestamptz not null default now()
);
create index br_runs_user on public.br_runs (user_id, created_at desc);
create index br_runs_time on public.br_runs (created_at);
alter table public.br_profiles enable row level security;
alter table public.br_saves enable row level security;
alter table public.br_runs enable row level security;
revoke all on public.br_profiles, public.br_saves, public.br_runs from anon, authenticated;

-- 이번 주 시작: 한국 시간 월요일 0시
create function public.br_week() returns timestamptz language sql stable set search_path = '' as
$$ select date_trunc('week', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul' $$;

create function public.br_me() returns jsonb language sql stable security definer set search_path = '' as
$$ select jsonb_build_object(
  'nick', (select nick from public.br_profiles where id = auth.uid()),
  'save', (select data from public.br_saves where id = auth.uid())) $$;

create function public.br_set_nick(p_nick text) returns text language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return 'login'; end if;
  if p_nick is null or p_nick !~ '^[가-힣A-Za-z0-9_]{2,12}$' then return 'format'; end if;
  insert into public.br_profiles (id, nick) values (auth.uid(), p_nick)
  on conflict (id) do update set nick = excluded.nick;
  return 'ok';
exception when unique_violation then return 'taken';
end $$;

create function public.br_save(p_data jsonb) returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'login'; end if;
  insert into public.br_saves (id, data) values (auth.uid(), p_data)
  on conflict (id) do update set data = excluded.data, updated_at = now();
end $$;

-- WPM과 XP는 서버가 계산한다. 실제로 흐른 시간보다 긴 기록은 받지 않는다.
create function public.br_submit(p_kind text, p_chars int, p_dur numeric, p_acc int, p_won boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_wpm int; v_last timestamptz; v_ok boolean;
begin
  perform 1 from public.br_profiles where id = auth.uid() for update;
  if not found then return jsonb_build_object('status', 'nick'); end if;
  v_ok := p_kind in ('r','e','v','c','d') and p_chars between 15 and 20000 and p_dur between 5 and 1300 and p_acc between 60 and 100;
  if v_ok is not true then return jsonb_build_object('status', 'invalid'); end if;
  v_wpm := round(p_chars / 5.0 / (p_dur / 60));
  if v_wpm > 250 then return jsonb_build_object('status', 'invalid'); end if;
  select max(created_at) into v_last from public.br_runs where user_id = auth.uid();
  if v_last is not null and now() - v_last < make_interval(secs => greatest(0, p_dur - 3)::double precision) then
    return jsonb_build_object('status', 'invalid');
  end if;
  insert into public.br_runs (user_id, kind, wpm, acc, xp, dur) values (auth.uid(), p_kind, v_wpm, p_acc,
    round(p_chars / 5.0 * p_acc / 100) + case when p_won then 20 else 0 end, p_dur);
  return jsonb_build_object('status', 'ok');
end $$;

-- 속도 랭킹은 공통 글(r,e,v), 정확도 90% 이상, 20초 이상만 센다. 상위 50명과 내 순위를 준다.
create function public.br_board(p_metric text, p_week boolean) returns table (pos bigint, nick text, val bigint, me boolean)
language sql stable security definer set search_path = '' as $$
  with s as (
    select user_id, case when p_metric = 'xp' then sum(xp)
      else max(wpm) filter (where kind in ('r','e','v') and acc >= 90 and dur >= 20) end::bigint as v
    from public.br_runs where not coalesce(p_week, true) or created_at >= public.br_week() group by user_id),
  r as (select user_id, v, rank() over (order by v desc) as p, row_number() over (order by v desc, user_id) as n from s where v > 0)
  select r.p, b.nick, r.v, coalesce(r.user_id = auth.uid(), false) from r join public.br_profiles b on b.id = r.user_id
  where r.n <= 50 or r.user_id = auth.uid() order by r.n $$;

create function public.br_forget() returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.br_profiles where id = auth.uid();
  delete from public.br_saves where id = auth.uid();
end $$;

revoke execute on function public.br_week(), public.br_me(), public.br_set_nick(text), public.br_save(jsonb), public.br_submit(text,int,numeric,int,boolean), public.br_board(text,boolean), public.br_forget() from public, anon, authenticated;
grant execute on function public.br_me(), public.br_set_nick(text), public.br_save(jsonb), public.br_submit(text,int,numeric,int,boolean), public.br_forget() to authenticated;
grant execute on function public.br_board(text,boolean) to anon, authenticated;
