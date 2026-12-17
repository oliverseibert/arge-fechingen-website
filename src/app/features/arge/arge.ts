import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SeoService } from '../../core/seo.service';
import { PageHeader } from '../../shared/page-header';

@Component({
  selector: 'app-arge',
  imports: [PageHeader],
  templateUrl: './arge.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Arge {
  constructor() {
    inject(SeoService).set({
      title: 'Die ARGE',
      path: '/die-arge',
      description:
        'Die ARGE Fechingen: 1969 gegründeter Zusammenschluss von 16 Fechinger Vereinen und Vereinigungen für Kultur, Kunst und Brauchtum.',
    });
  }
}
