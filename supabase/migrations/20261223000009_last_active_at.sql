-- Letzte Aktivität im Verwaltungsbereich. Aussagekräftiger als der letzte Login,
-- weil eine Anmeldung über Wochen bestehen bleiben kann.

alter table public.profiles add column last_active_at timestamptz;

comment on column public.profiles.last_active_at is
  'Letzte Nutzung des Verwaltungsbereichs (auf einige Minuten genau)';

-- Startwert für bestehende Benutzer: letzter Login
update public.profiles p
set last_active_at = u.last_sign_in_at
from auth.users u
where u.id = p.id;

-- Funktion statt UPDATE-Policy, siehe update_own_name()
create function public.touch_activity()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.profiles
  set last_active_at = now()
  where id = (select auth.uid())
    and active
    and (last_active_at is null or last_active_at < now() - interval '1 minute');
$$;

revoke execute on function public.touch_activity() from public, anon;
grant execute on function public.touch_activity() to authenticated, service_role;
