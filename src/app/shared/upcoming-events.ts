import { ChangeDetectionStrategy, Component, inject, input, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EventItem, EventsService } from '../data/events.service';
import {
  formatDay,
  formatEventEnd,
  formatShortMonth,
  formatShortWeekday,
  formatTime,
  formatWeekday,
} from './format';
import { Icon } from './icon';

/** Liste der nächsten Termine aller Kategorien (Startseite, Neues). */
@Component({
  selector: 'app-upcoming-events',
  imports: [RouterLink, Icon],
  template: `
    @if (events.isLoading()) {
      <p class="muted" aria-live="polite">Termine werden geladen …</p>
    } @else if (events.error()) {
      <p class="alert alert-error" role="alert">Die Termine konnten nicht geladen werden.</p>
    } @else {
      @let items = events.value() ?? [];
      @if (items.length === 0) {
        <p class="muted empty">Derzeit stehen keine Termine an.</p>
      } @else {
        <ul class="list" [class.compact]="compact()">
          @for (event of items; track event.id) {
            <li class="card item">
              <div class="date-tile" aria-hidden="true">
                <span class="small">{{ formatShortWeekday(event.starts_at) }}</span>
                <span class="day">{{ formatDay(event.starts_at) }}</span>
                <span class="small">{{ formatShortMonth(event.starts_at) }}</span>
              </div>
              <div class="body">
                @if (isJubilee(event)) {
                  <a routerLink="/jubilaeum-2027" class="badge badge-primary jubilee"
                    >Jubiläum 2027</a
                  >
                }
                <h3>{{ event.title }}</h3>
                <ul class="meta">
                  <li>
                    <app-icon name="clock" />
                    <time [attr.datetime]="event.starts_at"
                      >{{ formatWeekday(event.starts_at) }},
                      {{ formatTime(event.starts_at) }} Uhr</time
                    >
                    @if (event.ends_at) {
                      –
                      <time [attr.datetime]="event.ends_at">{{
                        formatEventEnd(event.starts_at, event.ends_at)
                      }}</time>
                    }
                  </li>
                  @if (event.location) {
                    <li>
                      <app-icon name="map-pin" /><span class="visually-hidden">Ort: </span
                      >{{ event.location }}
                    </li>
                  }
                </ul>
                @if (event.description && !compact()) {
                  <p class="description">{{ event.description }}</p>
                }
              </div>
            </li>
          }
        </ul>
      }
    }
  `,
  styles: `
    .list {
      display: grid;
      gap: var(--space-3);
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .compact {
      @media (min-width: 56rem) {
        grid-template-columns: repeat(auto-fill, minmax(20rem, 1fr));
      }
    }
    .item {
      flex-direction: row;
      align-items: flex-start;
      gap: var(--space-3);
      padding: var(--space-3);
    }
    .date-tile {
      display: grid;
      place-items: center;
      flex-shrink: 0;
      width: 4rem;
      padding-block: var(--space-2);
      border-radius: var(--radius);
      background: var(--color-accent);
      color: var(--color-primary-ink);
      line-height: 1.1;
      .small {
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .day {
        font-size: 1.6rem;
        font-weight: 800;
        color: var(--color-navy);
      }
    }
    .body {
      min-width: 0;
    }
    .jubilee {
      position: relative;
      z-index: 2;
      margin-bottom: var(--space-1);
      text-decoration: none;
    }
    h3 {
      font-size: 1.1rem;
      margin: 0 0 var(--space-1);
    }
    .meta {
      display: grid;
      gap: 0.15rem;
      list-style: none;
      margin: 0;
      padding: 0;
      font-size: 0.9rem;
      color: var(--color-text-muted);
      li {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 0.4rem;
      }
      app-icon {
        width: 0.95rem;
        height: 0.95rem;
        color: var(--color-primary);
      }
    }
    .description {
      margin: var(--space-2) 0 0;
      font-size: 0.95rem;
      white-space: pre-line;
    }
    .empty {
      margin: 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UpcomingEvents {
  private readonly eventsService = inject(EventsService);

  readonly limit = input(6);
  /** Mehrspaltig, ohne Beschreibung */
  readonly compact = input(false);

  protected readonly events = resource({
    params: () => this.limit(),
    loader: ({ params }) => this.eventsService.listUpcoming(params),
  });

  protected readonly formatDay = formatDay;
  protected readonly formatShortWeekday = formatShortWeekday;
  protected readonly formatShortMonth = formatShortMonth;
  protected readonly formatWeekday = formatWeekday;
  protected readonly formatTime = formatTime;
  protected readonly formatEventEnd = formatEventEnd;

  protected isJubilee(event: EventItem): boolean {
    return event.category === 'jubilaeum_2027';
  }
}
