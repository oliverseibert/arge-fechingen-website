import { ChangeDetectionStrategy, Component, computed, inject, resource } from '@angular/core';
import { EventsService, groupEventsByMonth } from '../../data/events.service';
import { SeoService } from '../../core/seo.service';
import { Icon } from '../../shared/icon';
import { PageHeader } from '../../shared/page-header';
import { Todo } from '../../shared/todo';
import {
  formatDay,
  formatEventEnd,
  formatShortWeekday,
  formatTime,
  formatWeekday,
} from '../../shared/format';

@Component({
  selector: 'app-jubilaeum',
  imports: [PageHeader, Icon, Todo],
  templateUrl: './jubilaeum.html',
  styleUrl: './jubilaeum.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Jubilaeum {
  private readonly eventsService = inject(EventsService);
  protected readonly formatWeekday = formatWeekday;
  protected readonly formatTime = formatTime;
  protected readonly formatDay = formatDay;
  protected readonly formatShortWeekday = formatShortWeekday;
  protected readonly endLabel = formatEventEnd;

  protected readonly events = resource({
    loader: () => this.eventsService.listByCategory('jubilaeum_2027'),
  });
  protected readonly months = computed(() => groupEventsByMonth(this.events.value() ?? []));

  constructor() {
    inject(SeoService).set({
      title: 'Jubiläum 2027',
      path: '/jubilaeum-2027',
      description:
        '1250 Jahre Fechingen: Alle Termine und Veranstaltungen zum Jubiläum 2027 – 777 wurde Fechingen erstmals urkundlich erwähnt.',
    });
  }
}
