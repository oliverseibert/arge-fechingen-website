import { ChangeDetectionStrategy, Component, inject, resource } from '@angular/core';
import { EventsService } from '../../data/events.service';
import { SeoService } from '../../core/seo.service';
import { EventMonthList } from '../../shared/event-month-list';
import { Icon } from '../../shared/icon';
import { PageHeader } from '../../shared/page-header';
import { Todo } from '../../shared/todo';

@Component({
  selector: 'app-jubilaeum',
  imports: [PageHeader, Icon, Todo, EventMonthList],
  templateUrl: './jubilaeum.html',
  styleUrl: './jubilaeum.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Jubilaeum {
  private readonly eventsService = inject(EventsService);

  protected readonly events = resource({
    loader: () => this.eventsService.listByCategory('jubilaeum_2027'),
  });

  constructor() {
    inject(SeoService).set({
      title: 'Jubiläum 2027',
      path: '/jubilaeum-2027',
      description:
        '1250 Jahre Fechingen: Alle Termine und Veranstaltungen zum Jubiläum 2027 – 777 wurde Fechingen erstmals urkundlich erwähnt.',
    });
  }
}
