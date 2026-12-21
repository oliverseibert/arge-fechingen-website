import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { SeoService } from '../../core/seo.service';
import { PageHeader } from '../../shared/page-header';

// Angaben nach § 5 DDG und § 18 Abs. 2 MStV
@Component({
  selector: 'app-impressum',
  imports: [PageHeader],
  template: `
    <app-page-header title="Impressum" />
    <div class="container section">
      <article class="prose">
        <h2>Angaben gemäß § 5 DDG</h2>
        <p>
          Arbeitsgemeinschaft Fechinger Ortsvereine e.&nbsp;V.<br />
          Römerbergstraße 6<br />
          66130 Saarbrücken
        </p>

        <h2>Vertreten durch</h2>
        <p>den Vorsitzenden Jens Ammer</p>

        <h2>Kontakt</h2>
        <p>
          E-Mail: <a [href]="'mailto:' + email">{{ email }}</a>
        </p>

        <h2>Registereintrag</h2>
        <p>
          Eintragung im Vereinsregister<br />
          Registergericht: Amtsgericht Saarbrücken<br />
          Registernummer: VR&nbsp;3186
        </p>

        <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
        <p>
          Jens Ammer<br />
          Römerbergstraße 6<br />
          66130 Saarbrücken
        </p>

        <h2>Bildnachweise</h2>
        <p>
          Gruppenbild des Vorstands: Heiko Lehmann<br />
          Fotos der ev. Kirche und der Gänsegretel: Jens Ammer
        </p>
      </article>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Impressum {
  protected readonly email = environment.contactEmail;

  constructor() {
    inject(SeoService).set({ title: 'Impressum', path: '/impressum' });
  }
}
