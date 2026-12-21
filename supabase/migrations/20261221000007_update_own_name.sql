-- Eigenen Anzeigenamen ändern dürfen alle aktiven Benutzer.
-- Bewusst als Funktion statt UPDATE-Policy: eine Policy auf die eigene Zeile
-- würde auch Rolle und Status freigeben.

create function public.update_own_name(new_name text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  trimmed text := nullif(btrim(new_name), '');
begin
  if char_length(trimmed) > 100 then
    raise exception 'Der Name darf höchstens 100 Zeichen lang sein';
  end if;

  update public.profiles
  set name = trimmed
  where id = (select auth.uid()) and active;

  if not found then
    raise exception 'Kein aktives Profil gefunden';
  end if;
end;
$$;

revoke execute on function public.update_own_name(text) from public, anon;
grant execute on function public.update_own_name(text) to authenticated, service_role;
