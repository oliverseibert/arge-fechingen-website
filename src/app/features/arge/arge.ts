import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';
import { Icon } from '../../shared/icon';
import { PageHeader } from '../../shared/page-header';

@Component({
  selector: 'app-arge',
  imports: [PageHeader, Icon, RouterLink],
  templateUrl: './arge.html',
  styleUrl: './arge.scss',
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
