import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SeoService } from '../../core/seo.service';
import { Icon } from '../../shared/icon';
import { PageHeader } from '../../shared/page-header';
import { MITGLIEDSVEREINE } from './vereine.data';

@Component({
  selector: 'app-vereine',
  imports: [PageHeader, Icon],
  templateUrl: './vereine.html',
  styleUrl: './vereine.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Vereine {
  protected readonly vereine = MITGLIEDSVEREINE;

  constructor() {
    inject(SeoService).set({
      title: 'Vereine',
      path: '/vereine',
      description: 'Die 16 Mitgliedsvereine und Vereinigungen der ARGE Fechingen.',
    });
  }
}
