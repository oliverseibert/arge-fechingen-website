import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { EVENT_CATEGORIES, EventCategory, EventItem } from '../../data/events.service';
import { Loaded } from '../../core/preload';
import { SeoService } from '../../core/seo.service';
import { EventOverview } from '../../shared/event-overview';
import { FeaturedPoster } from '../../shared/featured-poster';
import { PageHeader } from '../../shared/page-header';

type Filter = EventCategory | 'alle';

@Component({
  selector: 'app-termine',
  imports: [PageHeader, EventOverview, FeaturedPoster],
  templateUrl: './termine.html',
  styleUrl: './termine.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Termine {
  protected readonly filters: { value: Filter; label: string }[] = [
    { value: 'alle', label: 'Alle' },
    ...EVENT_CATEGORIES,
  ];
  protected readonly filter = signal<Filter>('alle');

  /** Vor dem Seitenwechsel geladen, siehe app.routes.ts */
  readonly events = input.required<Loaded<EventItem[]>>();

  protected readonly filtered = computed(() => {
    const filter = this.filter();
    const all = this.events().value ?? [];
    return filter === 'alle' ? all : all.filter((e) => e.category === filter);
  });

  constructor() {
    inject(SeoService).set({
      title: 'Termine',
      path: '/termine',
      description:
        'Alle Termine und Veranstaltungen der ARGE Fechingen und zum Jubiläum 2027 – nach Monaten sortiert.',
    });
  }
}
