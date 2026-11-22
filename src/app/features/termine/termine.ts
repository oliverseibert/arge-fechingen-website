import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  resource,
  signal,
} from '@angular/core';
import {
  EVENT_CATEGORIES,
  EventCategory,
  EventsService,
  isUpcoming,
} from '../../data/events.service';
import { SeoService } from '../../core/seo.service';
import { EventMonthList } from '../../shared/event-month-list';
import { Icon } from '../../shared/icon';
import { PageHeader } from '../../shared/page-header';

type Filter = EventCategory | 'alle';

@Component({
  selector: 'app-termine',
  imports: [PageHeader, Icon, EventMonthList],
  templateUrl: './termine.html',
  styleUrl: './termine.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Termine {
  private readonly eventsService = inject(EventsService);

  protected readonly filters: { value: Filter; label: string }[] = [
    { value: 'alle', label: 'Alle' },
    ...EVENT_CATEGORIES,
  ];
  protected readonly filter = signal<Filter>('alle');
  protected readonly showPast = signal(false);

  protected readonly events = resource({ loader: () => this.eventsService.listAllPublic() });

  private readonly filtered = computed(() => {
    const filter = this.filter();
    const all = this.events.value() ?? [];
    return filter === 'alle' ? all : all.filter((e) => e.category === filter);
  });
  protected readonly upcoming = computed(() => this.filtered().filter((e) => isUpcoming(e)));
  protected readonly past = computed(() => this.filtered().filter((e) => !isUpcoming(e)));

  constructor() {
    inject(SeoService).set({
      title: 'Termine',
      path: '/termine',
      description:
        'Alle Termine und Veranstaltungen der ARGE Fechingen und zum Jubiläum 2027 – nach Monaten sortiert.',
    });
  }
}
