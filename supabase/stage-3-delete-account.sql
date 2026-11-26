-- VYRO Stage 3: let a signed-in user delete their own account (login + data).
-- Run once in Supabase Dashboard > SQL Editor > New query.
-- After this, the "Delete account" button removes the auth user for real,
-- so the email/password can no longer sign in.
-- Safe to re-run.

create or replace function public.vyro_delete_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'not authenticated';
  end if;
  -- profiles.id references auth.users(id) on delete cascade;
  -- this also removes the profile row and the synced workspace metadata.
  delete from auth.users where id = me;
end;
$$;

revoke all on function public.vyro_delete_account() from public;
revoke all on function public.vyro_delete_account() from anon;
grant execute on function public.vyro_delete_account() to authenticated;

-- Make the new RPC visible to the API immediately.
notify pgrst, 'reload schema';
