import { ChangeDetectionStrategy, Component, inject, resource } from '@angular/core';
import { EventsService } from '../../data/events.service';
import { SeoService } from '../../core/seo.service';
import { EventOverview } from '../../shared/event-overview';
import { PageHeader } from '../../shared/page-header';

@Component({
  selector: 'app-jubilaeum',
  imports: [PageHeader, EventOverview],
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
        '1250 Jahre Fechingen: 2027 feiert Fechingen mit vielen Festen über das ganze Jahr – mit Festakt am 6. März 2027 und allen Terminen im Jubiläumsjahr.',
    });
  }
}
