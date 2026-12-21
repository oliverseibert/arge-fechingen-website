import { formatEventEnd, formatEventStart, normalizeUrl, slugWithDate, slugify } from './format';

describe('slugify', () => {
  it('ersetzt Umlaute und Sonderzeichen', () => {
    expect(slugify('Großes Fest: Jubiläum 2027 in Fechingen!')).toBe(
      'grosses-fest-jubilaeum-2027-in-fechingen',
    );
  });

  it('entfernt Bindestriche am Rand', () => {
    expect(slugify('  – Hallo –  ')).toBe('hallo');
  });
});

describe('slugWithDate', () => {
  it('hängt das Datum in deutscher Ortszeit an', () => {
    // 23:30 UTC ist in Deutschland schon der nächste Tag
    expect(slugWithDate('sommerfest', new Date('2027-07-02T23:30:00Z'))).toBe(
      'sommerfest-2027-07-03',
    );
  });
});

describe('normalizeUrl', () => {
  it('ergänzt https:// und mailto:', () => {
    expect(normalizeUrl('www.example.de')).toBe('https://www.example.de');
    expect(normalizeUrl('info@example.de')).toBe('mailto:info@example.de');
    expect(normalizeUrl('/neues')).toBe('/neues');
    expect(normalizeUrl('  ')).toBe('');
  });
});

describe('Terminzeiten', () => {
  const event = {
    starts_at: '2027-07-03T08:00:00Z',
    ends_at: '2027-07-03T15:00:00Z',
    all_day: false,
  };
  const allDay = {
    starts_at: '2027-07-02T22:00:00Z',
    ends_at: '2027-07-04T21:59:00Z',
    all_day: true,
  };

  it('zeigt Uhrzeiten bei festen Zeiten', () => {
    expect(formatEventStart(event)).toBe('3. Juli 10:00 Uhr');
    expect(formatEventEnd(event)).toBe('17:00 Uhr');
  });

  it('zeigt bei ganztägigen Terminen nur Tage', () => {
    expect(formatEventStart(allDay)).toBe('3. Juli');
    expect(formatEventEnd(allDay)).toBe('4. Juli');
    expect(formatEventEnd({ ...allDay, ends_at: '2027-07-03T21:59:00Z' })).toBeNull();
  });
});
