-- Website-Einstellungen (eine Zeile) und ganztägige Termine

create table public.site_settings (
  id boolean primary key default true check (id),
  newsletter_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

comment on table public.site_settings is 'Einstellungen der Website, genau eine Zeile';
comment on column public.site_settings.newsletter_enabled is 'Newsletter-Anmeldung auf der Website anzeigen';

insert into public.site_settings (id) values (true);

create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

alter table public.site_settings enable row level security;

-- Lesen darf jeder, ändern nur Admins
create policy "site_settings_select_all"
  on public.site_settings for select
  to anon, authenticated
  using (true);

create policy "site_settings_update_admin"
  on public.site_settings for update
  to authenticated
  using (public.has_role('admin'))
  with check (public.has_role('admin'));

-- Ganztägige Termine: Anzeige ohne Uhrzeit
alter table public.events add column all_day boolean not null default false;

comment on column public.events.all_day is 'Ganztägig: nur Datum anzeigen, ends_at = Ende des letzten Tages';
