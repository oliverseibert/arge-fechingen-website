import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SeoService } from '../../core/seo.service';
import { PageHeader } from '../../shared/page-header';
import { GRUPPENBILD, VORSTAND } from './vorstand.data';

@Component({
  selector: 'app-vorstand',
  imports: [PageHeader],
  templateUrl: './vorstand.html',
  styleUrl: './vorstand.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Vorstand {
  protected readonly vorstand = VORSTAND;
  protected readonly gruppenbild = GRUPPENBILD;

  constructor() {
    inject(SeoService).set({
      title: 'Der Vorstand',
      path: '/vorstand',
      description:
        'Der Vorstand der ARGE Fechingen: Vorsitzender Jens Ammer, stellvertretender Vorsitzender Peter Strobel und weitere Mitglieder.',
    });
  }
}
