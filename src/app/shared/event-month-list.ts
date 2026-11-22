import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EventItem, groupEventsByMonth } from '../data/events.service';
import { formatDay, formatEventEnd, formatShortWeekday, formatTime, formatWeekday } from './format';
import { Icon } from './icon';

/** Termine nach Monaten gruppiert, mit Datums-Kachel (Termine, Jubiläum). */
@Component({
  selector: 'app-event-month-list',
  imports: [Icon, RouterLink],
  template: `
    @for (month of months(); track month.key) {
      <section class="month" [attr.aria-labelledby]="idPrefix() + month.key">
        <h2 [id]="idPrefix() + month.key">{{ month.label }}</h2>
        <ul class="events">
          @for (event of month.events; track event.id) {
            <li class="card event">
              <div class="date-tile" aria-hidden="true">
                <span class="weekday">{{ formatShortWeekday(event.starts_at) }}</span>
                <span class="day">{{ formatDay(event.starts_at) }}</span>
              </div>
              <div class="body">
                @if (showCategory() && event.category === 'jubilaeum_2027') {
                  <a routerLink="/jubilaeum-2027" class="badge badge-primary category"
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
                @if (event.description) {
                  <p class="description">{{ event.description }}</p>
                }
              </div>
            </li>
          }
        </ul>
      </section>
    }
  `,
  styles: `
    .month {
      margin-top: var(--space-5);
      h2 {
        display: inline-block;
        padding-bottom: var(--space-1);
        border-bottom: 3px solid var(--color-gold);
        margin-bottom: var(--space-4);
      }
    }
    .events {
      display: grid;
      gap: var(--space-3);
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .event {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: var(--space-4);
      align-items: start;
    }
    .date-tile {
      display: grid;
      place-items: center;
      width: 4.25rem;
      padding-block: var(--space-2);
      border-radius: var(--radius);
      background: var(--color-accent);
      color: var(--color-primary-ink);
      line-height: 1.1;
      .weekday {
        font-size: 0.8rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }
      .day {
        font-size: 1.75rem;
        font-weight: 800;
        color: var(--color-navy);
      }
    }
    .category {
      margin-bottom: var(--space-2);
      text-decoration: none;
    }
    h3 {
      font-size: 1.25rem;
      margin-bottom: var(--space-2);
    }
    .meta {
      display: grid;
      gap: var(--space-1);
      list-style: none;
      margin: 0;
      padding: 0;
      color: var(--color-text-muted);
      font-size: 0.95rem;
      li {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        flex-wrap: wrap;
      }
      app-icon {
        width: 1rem;
        height: 1rem;
        color: var(--color-primary);
      }
    }
    .description {
      margin: var(--space-3) 0 0;
      white-space: pre-line;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EventMonthList {
  readonly events = input.required<EventItem[]>();
  /** Kennzeichnet Jubiläumstermine mit einem Label */
  readonly showCategory = input(false);
  /** Präfix für die IDs der Monatsüberschriften */
  readonly idPrefix = input('monat-');

  protected readonly months = computed(() => groupEventsByMonth(this.events()));

  protected readonly formatDay = formatDay;
  protected readonly formatShortWeekday = formatShortWeekday;
  protected readonly formatWeekday = formatWeekday;
  protected readonly formatTime = formatTime;
  protected readonly formatEventEnd = formatEventEnd;
}
