import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { EventItem, isUpcoming } from '../data/events.service';
import { EventMonthList } from './event-month-list';
import { Icon } from './icon';

/** Kommende Termine nach Monaten; vergangene erst nach Aufklappen sichtbar. */
@Component({
  selector: 'app-event-overview',
  imports: [EventMonthList, Icon],
  template: `
    @if (upcoming().length === 0) {
      <div class="card empty">
        <span class="icon-tile"><app-icon name="calendar" /></span>
        <div>
          <h2>{{ emptyTitle() }}</h2>
          <p class="muted">{{ emptyText() }}</p>
        </div>
      </div>
    } @else {
      <app-event-month-list [events]="upcoming()" [showCategory]="showCategory()" />
    }

    @if (past().length > 0) {
      <section class="past" aria-labelledby="past-title">
        <h2 id="past-title" class="visually-hidden">Vergangene Termine</h2>
        <button
          type="button"
          class="btn btn-secondary"
          [attr.aria-expanded]="showPast()"
          aria-controls="past-list"
          (click)="showPast.set(!showPast())"
        >
          {{ showPast() ? 'Vergangene Termine ausblenden' : 'Vergangene Termine anzeigen' }}
          ({{ past().length }})
        </button>
        <div id="past-list" [hidden]="!showPast()">
          @if (showPast()) {
            <app-event-month-list
              [events]="past()"
              [showCategory]="showCategory()"
              idPrefix="vergangen-"
            />
          }
        </div>
      </section>
    }
  `,
  styles: `
    .empty {
      flex-direction: row;
      gap: var(--space-4);
      align-items: center;
      max-width: 44rem;
      margin-top: var(--space-4);
      h2 {
        font-size: 1.25rem;
        margin-bottom: var(--space-1);
      }
      p {
        margin: 0;
      }
    }
    .past {
      margin-top: var(--space-6);
      padding-top: var(--space-4);
      border-top: 1px solid var(--color-border);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EventOverview {
  readonly events = input.required<EventItem[]>();
  readonly showCategory = input(false);
  readonly emptyTitle = input('Derzeit stehen keine Termine an');
  readonly emptyText = input('Neue Termine finden Sie hier, sobald sie feststehen.');

  protected readonly showPast = signal(false);
  protected readonly upcoming = computed(() => this.events().filter((e) => isUpcoming(e)));
  protected readonly past = computed(() => this.events().filter((e) => !isUpcoming(e)));
}
