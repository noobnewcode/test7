create table if not exists public.profiles(id uuid primary key references auth.users on delete cascade,data jsonb not null,updated_at timestamptz default now());
create table if not exists public.push_subscriptions(endpoint text primary key,user_id uuid not null references auth.users on delete cascade,subscription jsonb not null,reminder text not null,timezone text not null,last_sent text);
create table if not exists public.ai_usage(user_id uuid references auth.users on delete cascade,day date,count integer not null default 0,primary key(user_id,day));
alter table profiles enable row level security;
alter table push_subscriptions enable row level security;
alter table ai_usage enable row level security;
drop policy if exists own_profile on profiles;
create policy own_profile on profiles for all to authenticated using(auth.uid()=id) with check(auth.uid()=id);
drop policy if exists own_push on push_subscriptions;
create policy own_push on push_subscriptions for all to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
create or replace function public.consume_ai(p_user uuid) returns boolean language plpgsql security definer set search_path=public as $$ declare n integer; begin insert into ai_usage values(p_user,current_date,1) on conflict(user_id,day) do update set count=ai_usage.count+1 where ai_usage.count<20 returning count into n; return n is not null; end $$;
revoke all on function public.consume_ai(uuid) from public,anon,authenticated;
grant execute on function public.consume_ai(uuid) to service_role;

alter table public.profiles add column if not exists revision bigint not null default 1;
create or replace function public.save_profile(p_data jsonb,p_revision bigint) returns bigint language plpgsql security invoker set search_path=public as $$
declare r bigint; begin
if auth.uid() is null or octet_length(p_data::text)>4000000 then raise exception 'Invalid profile'; end if;
if p_revision is null then insert into profiles(id,data,revision) values(auth.uid(),p_data,1) on conflict do nothing returning revision into r;
else update profiles set data=p_data,revision=revision+1,updated_at=now() where id=auth.uid() and revision=p_revision returning revision into r; end if;
return r; end $$;
revoke all on function public.save_profile(jsonb,bigint) from public,anon;
grant execute on function public.save_profile(jsonb,bigint) to authenticated;

-- Shared spaces: only explicit members can read; owner manages membership.
create table if not exists public.family_spaces(id uuid primary key default gen_random_uuid(), owner uuid not null references auth.users on delete cascade default auth.uid(), name text not null check(char_length(name) between 1 and 100));
create table if not exists public.family_members(space_id uuid references public.family_spaces on delete cascade, user_id uuid references auth.users on delete cascade, primary key(space_id,user_id));
create table if not exists public.family_tasks(id uuid primary key default gen_random_uuid(),space_id uuid not null references public.family_spaces on delete cascade,title text not null check(char_length(title) between 1 and 200),done boolean not null default false);
alter table public.family_spaces enable row level security;
alter table public.family_members enable row level security;
alter table public.family_tasks enable row level security;
create or replace function public.family_access(p uuid, owner_only boolean default false) returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.family_spaces f where f.id=p and (f.owner=auth.uid() or (not owner_only and exists(select 1 from public.family_members m where m.space_id=p and m.user_id=auth.uid())))) $$;
revoke all on function public.family_access(uuid,boolean) from public,anon;
grant execute on function public.family_access(uuid,boolean) to authenticated;
drop policy if exists family_read on family_spaces;
create policy family_read on family_spaces for select to authenticated using(public.family_access(id));
drop policy if exists family_create on family_spaces;
create policy family_create on family_spaces for insert to authenticated with check(owner=auth.uid());
drop policy if exists family_delete on family_spaces;
create policy family_delete on family_spaces for delete to authenticated using(owner=auth.uid());
drop policy if exists member_read on family_members;
create policy member_read on family_members for select to authenticated using(user_id=auth.uid() or public.family_access(space_id,true));
drop policy if exists member_add on family_members;
create policy member_add on family_members for insert to authenticated with check(public.family_access(space_id,true));
drop policy if exists member_remove on family_members;
create policy member_remove on family_members for delete to authenticated using(user_id=auth.uid() or public.family_access(space_id,true));
drop policy if exists task_access on family_tasks;
create policy task_access on family_tasks for all to authenticated using(public.family_access(space_id)) with check(public.family_access(space_id));

create table if not exists public.push_delivery(endpoint text references public.push_subscriptions(endpoint) on delete cascade, event_id text, created_at timestamptz default now(), primary key(endpoint,event_id));
alter table public.push_delivery enable row level security;
revoke all on public.push_delivery from anon,authenticated;
grant select,insert,delete on public.push_delivery to service_role;

-- Long-term upgrade: private history of accepted push sends (not proof of display).
create table if not exists public.notification_history (
 user_id uuid not null references auth.users(id) on delete cascade,
 event_id text not null,
 body text not null,
 sent_at timestamptz not null default now(),
 primary key(user_id,event_id)
);
alter table public.notification_history enable row level security;
revoke all on public.notification_history from anon,authenticated;
grant select on public.notification_history to authenticated;
grant select,insert,update,delete on public.notification_history to service_role;
drop policy if exists own_notification_history on public.notification_history;
create policy own_notification_history on public.notification_history for select to authenticated using (auth.uid()=user_id);
create index if not exists notification_history_time on public.notification_history(user_id,sent_at desc);
