-- Unterscheidet offene Einladungen von fertig eingerichteten Konten.
-- profiles.active bleibt die Freigabe durch den Admin und wird schon beim Einladen gesetzt.

alter table public.profiles add column registered_at timestamptz;

comment on column public.profiles.registered_at is
  'Zeitpunkt, zu dem der Benutzer sein Passwort gesetzt hat; null = Einladung noch offen';

-- Bestehende Benutzer, die ihre Einladung bereits angenommen haben
update public.profiles p
set registered_at = u.email_confirmed_at
from auth.users u
where u.id = p.id and u.email_confirmed_at is not null;

-- Wird nach dem Setzen des Passworts bzw. bei der Anmeldung mit Passwort aufgerufen.
-- Funktion statt UPDATE-Policy, siehe update_own_name().
create function public.complete_registration()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.profiles
  set registered_at = now()
  where id = (select auth.uid()) and registered_at is null;
$$;

revoke execute on function public.complete_registration() from public, anon;
grant execute on function public.complete_registration() to authenticated, service_role;
