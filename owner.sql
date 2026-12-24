-- Replace the placeholder with your confirmed user's UUID from Authentication > Users.
insert into hookstudio.owners(uid)
select id from auth.users
where id='YOUR-USER-UUID'::uuid and email_confirmed_at is not null
on conflict do nothing;
select uid from hookstudio.owners;
