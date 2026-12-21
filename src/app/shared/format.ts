import { TIME_ZONE } from '../data/events.service';

const dateFormat = new Intl.DateTimeFormat('de-DE', {
  timeZone: TIME_ZONE,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const dayMonthFormat = new Intl.DateTimeFormat('de-DE', {
  timeZone: TIME_ZONE,
  day: 'numeric',
  month: 'long',
});
const timeFormat = new Intl.DateTimeFormat('de-DE', {
  timeZone: TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
});
// en-CA liefert JJJJ-MM-TT
const isoDayFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
const dateTimeFormat = new Intl.DateTimeFormat('de-DE', {
  timeZone: TIME_ZONE,
  dateStyle: 'medium',
  timeStyle: 'short',
});

export const formatDate = (iso: string | null | undefined): string =>
  iso ? dateFormat.format(new Date(iso)) : '';
/** Tag und Monat, z. B. „24. Januar“ */
export const formatDayMonth = (iso: string): string => dayMonthFormat.format(new Date(iso));
export const formatTime = (iso: string): string => timeFormat.format(new Date(iso));
export const formatDateTime = (iso: string | null | undefined): string =>
  iso ? dateTimeFormat.format(new Date(iso)) : '–';

/** ISO-String → Wert für <input type="datetime-local"> (lokale Zeit des Browsers). */
export function toDateTimeLocal(iso: string | null | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

/** Wert aus <input type="datetime-local"> → ISO-String (UTC). */
export function fromDateTimeLocal(value: string): string | null {
  return value ? new Date(value).toISOString() : null;
}

/** Titel → URL-Slug (Umlaute ausgeschrieben). */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const dayFormat = new Intl.DateTimeFormat('de-DE', { timeZone: TIME_ZONE, day: 'numeric' });
const shortWeekdayFormat = new Intl.DateTimeFormat('de-DE', {
  timeZone: TIME_ZONE,
  weekday: 'short',
});

/** Tag im Monat, z. B. „15“ */
export const formatDay = (iso: string): string => dayFormat.format(new Date(iso));
/** Kurzer Wochentag, z. B. „Fr.“ */
export const formatShortWeekday = (iso: string): string => shortWeekdayFormat.format(new Date(iso));

const shortMonthFormat = new Intl.DateTimeFormat('de-DE', { timeZone: TIME_ZONE, month: 'short' });

/** Kurzer Monat, z. B. „Dez.“ */
export const formatShortMonth = (iso: string): string => shortMonthFormat.format(new Date(iso));

interface EventTimes {
  starts_at: string;
  ends_at: string | null;
  all_day: boolean;
}

/** Beginn eines Termins, z. B. „24. Januar 18:00 Uhr“; ganztägig nur „24. Januar“ */
export function formatEventStart(event: EventTimes): string {
  const day = formatDayMonth(event.starts_at);
  return event.all_day ? day : `${day} ${formatTime(event.starts_at)} Uhr`;
}

/** Ende eines Termins: am selben Tag nur Uhrzeit, sonst mit Datum; null = kein Ende anzeigen */
export function formatEventEnd(event: EventTimes): string | null {
  const end = event.ends_at;
  if (!end) return null;
  const sameDay = formatDate(event.starts_at) === formatDate(end);
  if (event.all_day) return sameDay ? null : formatDayMonth(end);
  const time = `${formatTime(end)} Uhr`;
  return sameDay ? time : `${formatDayMonth(end)} ${time}`;
}

/** Slug mit angehängtem Datum (Ortszeit), z. B. „sommerfest-2027-07-03“. */
export function slugWithDate(slug: string, date: Date): string {
  return `${slug}-${isoDayFormat.format(date)}`;
}

/** Adresse vervollständigen: „www.example.de“ → „https://www.example.de“. */
export function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(trimmed)) return trimmed;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return `mailto:${trimmed}`;
  return `https://${trimmed}`;
}
