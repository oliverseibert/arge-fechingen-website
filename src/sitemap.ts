import { environment } from './environments/environment';

/** Öffentliche Seiten für Suchmaschinen; neue Seiten hier ergänzen. */
const PAGES = [
  '/',
  '/neues',
  '/termine',
  '/die-arge',
  '/vereine',
  '/vorstand',
  '/jubilaeum-2027',
  '/ev-kirche',
  '/impressum',
  '/datenschutz',
];

interface NewsEntry {
  slug: string;
  updated_at: string;
}

/** Veröffentlichte Beiträge; die Zugriffsregeln der Datenbank blenden Entwürfe und geplante aus. */
async function loadNews(): Promise<NewsEntry[]> {
  const { supabaseUrl, supabaseAnonKey } = environment;
  if (!supabaseUrl || !supabaseAnonKey) return [];
  const response = await fetch(
    `${supabaseUrl}/rest/v1/news?select=slug,updated_at&status=eq.published&order=published_at.desc`,
    { headers: { apikey: supabaseAnonKey }, signal: AbortSignal.timeout(5000) },
  );
  if (!response.ok) throw new Error(`Beiträge nicht ladbar (${response.status})`);
  return response.json();
}

/** Sitemap mit allen öffentlichen Seiten und Beiträgen. */
export async function buildSitemap(): Promise<string> {
  const news = await loadNews();
  const urls = [
    ...PAGES.map((path) => `<url><loc>${environment.siteUrl}${path}</loc></url>`),
    // Slugs bestehen laut Datenbankregel nur aus a–z, 0–9 und Bindestrichen
    ...news.map(
      ({ slug, updated_at }) =>
        `<url><loc>${environment.siteUrl}/neues/${slug}</loc><lastmod>${updated_at}</lastmod></url>`,
    ),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
}
