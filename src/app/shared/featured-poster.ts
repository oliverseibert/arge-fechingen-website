import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from './icon';

/** Plakat zum Eröffnungsgottesdienst; verschwindet nach dem Termin von selbst. */
export const FEATURED_POSTER = {
  src: '/assets/bilder/plakat-festgottesdienst-2027.webp',
  alt: 'Plakat: 1250 Jahre Fechingen – Ökumenischer Fest-Gottesdienst zur Eröffnung des Jubiläumsjahres „Fechingen im Wandel der Zeit“, Sonntag, 3. Januar 2027, 17 Uhr, Evangelische Kirche Fechingen. Im Anschluss Empfang im Raum unter dem ev. Kindergarten.',
  width: 1024,
  height: 1536,
  // Bis Ende des Empfangs anzeigen
  visibleUntil: new Date('2027-01-03T22:00:00+01:00'),
};

/** Hervorgehobener Hinweis mit Plakat (Startseite, Neues, Termine). */
@Component({
  selector: 'app-featured-poster',
  imports: [Icon, RouterLink],
  template: `
    @if (visible) {
      <section class="poster card" [class.compact]="compact()" aria-labelledby="poster-title">
        <a class="image" [href]="poster.src" target="_blank" rel="noopener">
          <img
            [src]="poster.src"
            [alt]="poster.alt"
            [width]="poster.width"
            [height]="poster.height"
            loading="lazy"
          />
          <span class="visually-hidden">(Plakat in voller Größe öffnen)</span>
        </a>
        <div class="text">
          <span class="badge badge-primary">Eröffnung des Jubiläumsjahres</span>
          <h2 id="poster-title">Ökumenischer Fest-Gottesdienst</h2>
          <p class="motto">„Fechingen im Wandel der Zeit“</p>
          <ul class="meta">
            <li><app-icon name="calendar" />Sonntag, 3. Januar 2027, 17 Uhr</li>
            <li><app-icon name="map-pin" />Evangelische Kirche Fechingen</li>
          </ul>
          <p>
            Gefeiert von der Evangelischen Gemeinde Saarbrücken-Halberg, der Katholischen Pfarrei
            St. Martin Saarbrücken-Halberg und der Neuapostolischen Gemeinde Saarbrücken-Süd. Im
            Anschluss Empfang im Raum unter dem ev. Kindergarten.
          </p>
          <a routerLink="/jubilaeum-2027" class="btn">
            Alle Termine im Jubiläumsjahr <app-icon name="arrow-right" />
          </a>
        </div>
      </section>
    }
  `,
  styles: `
    .poster {
      display: grid;
      gap: var(--space-4);
      padding: var(--space-4);
      background: linear-gradient(135deg, var(--color-accent), var(--color-card) 60%);
      border-top: 4px solid var(--color-gold);
      @media (min-width: 48rem) {
        grid-template-columns: minmax(0, 18rem) 1fr;
        align-items: center;
        gap: var(--space-5);
        padding: var(--space-5);
      }
    }
    .compact {
      @media (min-width: 48rem) {
        grid-template-columns: minmax(0, 13rem) 1fr;
      }
    }
    .image {
      display: block;
      max-width: 18rem;
      margin-inline: auto;
      border-radius: var(--radius);
      overflow: hidden;
      box-shadow: var(--shadow-lift);
      img {
        display: block;
        width: 100%;
        height: auto;
        transition: transform 0.4s var(--ease);
      }
      &:hover img {
        transform: scale(1.02);
      }
    }
    .text {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--space-2);
      h2 {
        margin: var(--space-1) 0 0;
        font-size: clamp(1.5rem, 3vw, 2rem);
      }
      p {
        margin: 0;
      }
    }
    .motto {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 1.2rem;
      color: var(--color-primary-ink);
    }
    .meta {
      display: grid;
      gap: var(--space-1);
      list-style: none;
      margin: 0;
      padding: 0;
      font-weight: 600;
      li {
        display: flex;
        align-items: center;
        gap: var(--space-2);
      }
      app-icon {
        width: 1.1rem;
        height: 1.1rem;
        color: var(--color-primary);
      }
    }
    .btn {
      margin-top: var(--space-2);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeaturedPoster {
  /** Kleineres Plakat, z. B. auf der Seite „Termine“ */
  readonly compact = input(false);

  protected readonly poster = FEATURED_POSTER;
  protected readonly visible = new Date() < FEATURED_POSTER.visibleUntil;
}
