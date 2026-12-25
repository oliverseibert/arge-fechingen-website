-- Name des Verfassers für die öffentliche Beitragsseite.
-- Funktion statt SELECT-Policy auf profiles: so werden weder E-Mail noch Rolle sichtbar,
-- und nur Namen von Verfassern bereits veröffentlichter Beiträge.
create function public.news_author_name(news_slug text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select nullif(btrim(p.name), '')
  from public.news n
  join public.profiles p on p.id = n.author_id
  where n.slug = news_slug
    and n.status = 'published'
    and n.published_at <= now();
$$;

revoke execute on function public.news_author_name(text) from public;
grant execute on function public.news_author_name(text) to anon, authenticated, service_role;
