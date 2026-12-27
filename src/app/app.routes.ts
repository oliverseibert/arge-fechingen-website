import { Routes } from '@angular/router';
import { preload } from './core/preload';

const newsService = () => import('./data/news.service').then((m) => m.NewsService);
const eventsService = () => import('./data/events.service').then((m) => m.EventsService);
const settingsService = () => import('./data/settings.service').then((m) => m.SettingsService);

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
    resolve: { events: preload(eventsService, (s) => s.listUpcoming(3)) },
  },
  {
    path: 'neues',
    loadComponent: () => import('./features/news/news-list').then((m) => m.NewsList),
    resolve: {
      news: preload(newsService, (s) => s.listPublished()),
      newsletterEnabled: preload(settingsService, (s) => s.newsletterEnabled()),
    },
  },
  {
    path: 'neues/:slug',
    loadComponent: () => import('./features/news/news-detail').then((m) => m.NewsDetail),
    resolve: {
      news: preload(newsService, (s, route) => s.getPublishedBySlug(route.params['slug'])),
    },
  },
  {
    path: 'termine',
    loadComponent: () => import('./features/termine/termine').then((m) => m.Termine),
    resolve: { events: preload(eventsService, (s) => s.listAllPublic()) },
  },
  { path: 'die-arge', loadComponent: () => import('./features/arge/arge').then((m) => m.Arge) },
  {
    path: 'vorstand',
    loadComponent: () => import('./features/vorstand/vorstand').then((m) => m.Vorstand),
  },
  {
    path: 'ev-kirche',
    loadComponent: () => import('./features/kirche/kirche').then((m) => m.Kirche),
  },
  {
    path: 'vereine',
    loadComponent: () => import('./features/vereine/vereine').then((m) => m.Vereine),
  },
  {
    path: 'jubilaeum-2027',
    loadComponent: () => import('./features/jubilaeum/jubilaeum').then((m) => m.Jubilaeum),
    resolve: { events: preload(eventsService, (s) => s.listByCategory('jubilaeum_2027')) },
  },

  {
    path: 'impressum',
    loadComponent: () => import('./features/legal/impressum').then((m) => m.Impressum),
  },
  {
    path: 'datenschutz',
    loadComponent: () => import('./features/legal/datenschutz').then((m) => m.Datenschutz),
  },
  {
    path: 'newsletter/bestaetigen',
    loadComponent: () =>
      import('./features/newsletter/newsletter-confirm').then((m) => m.NewsletterConfirm),
  },
  {
    path: 'newsletter/abmelden',
    loadComponent: () =>
      import('./features/newsletter/newsletter-unsubscribe').then((m) => m.NewsletterUnsubscribe),
  },
  {
    path: 'admin',
    loadChildren: () => import('./features/admin/admin.routes').then((m) => m.adminRoutes),
  },
  {
    path: '**',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
