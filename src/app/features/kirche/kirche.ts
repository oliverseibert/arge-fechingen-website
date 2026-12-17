import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';
import { PageHeader } from '../../shared/page-header';

@Component({
  selector: 'app-kirche',
  imports: [PageHeader, RouterLink],
  templateUrl: './kirche.html',
  styleUrl: './kirche.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Kirche {
  constructor() {
    inject(SeoService).set({
      title: 'Ev. Kirche',
      path: '/ev-kirche',
      description:
        'Die ev. Kirche Fechingen: Der Kirchturm von um 1300 gilt als ältestes Gebäude in Fechingen – und die Kirche ist Teil des Logos der ARGE.',
    });
  }
}
