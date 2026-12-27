import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { EventItem } from '../../data/events.service';
import { Loaded } from '../../core/preload';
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
  /** Vor dem Seitenwechsel geladen, siehe app.routes.ts */
  readonly events = input.required<Loaded<EventItem[]>>();

  constructor() {
    inject(SeoService).set({
      title: 'Jubiläum 2027',
      path: '/jubilaeum-2027',
      description:
        '1250 Jahre Fechingen: 2027 feiert Fechingen mit vielen Festen über das ganze Jahr – mit Festakt am 6. März 2027 und allen Terminen im Jubiläumsjahr.',
    });
  }
}
