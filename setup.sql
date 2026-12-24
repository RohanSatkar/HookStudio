-- Run once in the SQL editor of a new Supabase project. Re-running retains data.
begin;
create schema if not exists hookstudio;
revoke all on schema hookstudio from public, anon, authenticated;
create table if not exists hookstudio.owners(uid uuid primary key references auth.users(id) on delete cascade);
create table if not exists hookstudio.learners(uid uuid primary key references auth.users(id) on delete cascade,alias text not null,done int not null,passed int not null,snapshot jsonb not null,updated bigint not null,paused boolean not null default false);
create table if not exists hookstudio.feedback(uid uuid primary key references auth.users(id) on delete cascade,message text not null,updated bigint not null,resolved boolean not null default false);
create table if not exists hookstudio.workshops(id uuid primary key,body jsonb not null,updated bigint not null);
revoke all on all tables in schema hookstudio from public,anon,authenticated;
alter table hookstudio.owners enable row level security;
alter table hookstudio.learners enable row level security;
alter table hookstudio.feedback enable row level security;
alter table hookstudio.workshops enable row level security;

create or replace function public.hookstudio_api(op text, payload jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 who uuid := auth.uid();
 owner_ok boolean := exists(select 1 from hookstudio.owners where uid=who);
 ts bigint := floor(extract(epoch from clock_timestamp())*1000)::bigint;
 st jsonb := payload->'state';
 opts jsonb := payload->'options';
 cnt int;
 result jsonb;
begin
 if op='session' then return jsonb_build_object('signed',who is not null,'admin',owner_ok); end if;
 if op='courses' then
 return coalesce((select jsonb_agg(body||jsonb_build_object('id',id) order by updated desc) from hookstudio.workshops),'[]'::jsonb);
 end if;
 if who is null then raise exception 'Sign in to continue.'; end if;
 if op like 'admin%' and not owner_ok then raise exception 'Administrator access required.'; end if;
 if octet_length(payload::text)>450000 then raise exception 'Backup is too large. Export your project locally.'; end if;
 case op
 when 'admin' then
 return jsonb_build_object('learners',coalesce((select jsonb_agg(to_jsonb(l)-'snapshot' order by updated desc) from hookstudio.learners l),'[]'::jsonb),
 'feedback',coalesce((select jsonb_agg(to_jsonb(f) order by updated desc) from hookstudio.feedback f),'[]'::jsonb));
 when 'backup' then
 if payload is null then
 select jsonb_build_object('snapshot',snapshot::text,'updated',updated,'paused',paused) into result from hookstudio.learners where uid=who;
 return coalesce(result,'{}'::jsonb);
 end if;
 if not coalesce(jsonb_typeof(st->'done')='array' and jsonb_array_length(st->'script')=4 and jsonb_typeof(st->'library')='array' and (payload->>'passed') ~ '^[0-6]$',false)
 or exists(select 1 from jsonb_array_elements_text(st->'done') x where x is null or x !~ '^([0-9]|1[01])$')
 or exists(select 1 from jsonb_array_elements(st->'script') x where jsonb_typeof(x)<>'string')
 then raise exception 'Invalid project.'; end if;
 select count(distinct x) into cnt from jsonb_array_elements_text(st->'done') x;
 if payload->>'version' is null then
 insert into hookstudio.learners(uid,alias,done,passed,snapshot,updated) values(who,left(coalesce(nullif(st->>'name',''),'Learner'),48),cnt,(payload->>'passed')::int,st,ts) on conflict do nothing;
 else
 ts:=greatest(ts,(payload->>'version')::bigint+1);
 update hookstudio.learners set alias=left(coalesce(nullif(st->>'name',''),'Learner'),48),done=cnt,passed=(payload->>'passed')::int,snapshot=st,updated=ts
 where uid=who and updated=(payload->>'version')::bigint and not paused;
 end if;
 if not found then raise exception 'Backup changed or paused. Refresh before saving.'; end if;
 when 'erase' then
 delete from hookstudio.learners where uid=who;
 delete from hookstudio.feedback where uid=who;
 when 'feedback' then
 if coalesce(length(trim(payload->>'message')),0) not between 1 and 800 then raise exception 'Write 1–800 characters.'; end if;
 insert into hookstudio.feedback values(who,trim(payload->>'message'),ts,false)
 on conflict(uid) do update set message=excluded.message,updated=ts,resolved=false;
 when 'admin/course' then
 if exists(select 1 from (values ('title',90),('lesson',3000),('exercise',500),('q',250),('why',500)) fields(k,n)
 where jsonb_typeof(payload->k) is distinct from 'string' or length(trim(payload->>k)) not between 1 and n)
 or coalesce(jsonb_array_length(opts),0)<>3
 or (select count(distinct lower(trim(o))) from jsonb_array_elements_text(opts) o where length(trim(o)) between 1 and 160)<>3
 or exists(select 1 from jsonb_array_elements(opts) o where jsonb_typeof(o)<>'string')
 or coalesce((payload->'correct')::text,'') not in ('0','1','2') then raise exception 'Check workshop fields and quiz choices.'; end if;
 insert into hookstudio.workshops values(coalesce((payload->>'id')::uuid,gen_random_uuid()),jsonb_build_object('title',payload->'title','lesson',payload->'lesson','exercise',payload->'exercise','q',payload->'q','options',opts,'correct',payload->'correct','why',payload->'why'),ts)
 on conflict(id) do update set body=excluded.body,updated=ts;
 when 'admin/delete' then delete from hookstudio.workshops where id=(payload->>'id')::uuid;
 when 'admin/pause' then update hookstudio.learners set paused=(payload->>'value')::boolean where uid=(payload->>'uid')::uuid;
 when 'admin/resolve' then update hookstudio.feedback set resolved=(payload->>'value')::boolean where uid=(payload->>'uid')::uuid;
 else raise exception 'Unknown operation.';
 end case;
 return jsonb_build_object('ok',true,'updated',ts);
end $$;
revoke all on function public.hookstudio_api(text,jsonb) from public;
grant execute on function public.hookstudio_api(text,jsonb) to anon,authenticated;
commit;
