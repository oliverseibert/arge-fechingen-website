import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { SeoService } from '../../core/seo.service';
import { PageHeader } from '../../shared/page-header';

// Entwurf, zugeschnitten auf das, was die Seite tatsächlich nutzt (Stand Dezember 2026):
// Vercel (Hosting), Supabase in Frankfurt (Datenbank, Bilder, Admin-Login), Resend (Newsletter),
// selbst gehostete Schriften, keine Cookies, kein Tracking.
// Vor dem Livegang fachlich prüfen lassen. Bei neuen Diensten (z. B. Karten, Videos,
// Statistik) muss dieser Text ergänzt werden.
@Component({
  selector: 'app-datenschutz',
  imports: [PageHeader],
  template: `
    <app-page-header title="Datenschutzerklärung" />
    <div class="container section">
      <article class="prose">
        <h2>1. Verantwortlicher</h2>
        <p>
          Verantwortlich für die Datenverarbeitung auf dieser Website ist:<br />
          Arbeitsgemeinschaft Fechinger Ortsvereine e.&nbsp;V.<br />
          Römerbergstraße 6<br />
          66130 Saarbrücken<br />
          vertreten durch den Vorsitzenden Jens Ammer<br />
          E-Mail: <a [href]="'mailto:' + email">{{ email }}</a>
        </p>
        <p>
          Einen Datenschutzbeauftragten haben wir nicht benannt, da wir dazu gesetzlich nicht
          verpflichtet sind.
        </p>

        <h2>2. Allgemeines</h2>
        <p>
          Wir verarbeiten personenbezogene Daten nur, soweit das für den Betrieb dieser Website und
          unserer Angebote nötig ist. Diese Website setzt keine Cookies zu Werbe- oder
          Statistikzwecken ein und nutzt keine Analyse- oder Tracking-Dienste. Die verwendeten
          Schriftarten liegen auf unserem eigenen Server; beim Aufruf werden keine Daten an Dritte
          wie Google übertragen.
        </p>

        <h2>3. Hosting und Server-Logfiles</h2>
        <p>
          Diese Website wird bei Vercel Inc. (USA) gehostet. Bei jedem Aufruf der Website werden
          automatisch Daten erfasst, die Ihr Browser übermittelt, insbesondere IP-Adresse, Datum und
          Uhrzeit des Zugriffs, aufgerufene Seite, Referrer-URL sowie Browser und Betriebssystem.
          Diese Daten sind technisch erforderlich, um die Website auszuliefern und ihre Sicherheit
          und Stabilität zu gewährleisten.
        </p>
        <p>
          Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO; unser berechtigtes Interesse liegt in
          einer sicheren und funktionsfähigen Bereitstellung der Website. Die Logfiles werden von
          Vercel nur für kurze Zeit gespeichert und anschließend gelöscht.
        </p>
        <p>
          Dabei können Daten in die USA übermittelt werden. Vercel ist unter dem EU-US Data Privacy
          Framework zertifiziert, für das die EU-Kommission ein angemessenes Datenschutzniveau
          festgestellt hat (Art. 45 DSGVO). Mit Vercel besteht ein Vertrag zur Auftragsverarbeitung.
        </p>

        <h2>4. Datenbank und Bilder</h2>
        <p>
          Inhalte wie Neuigkeiten, Termine und Bilder speichern wir beim Dienst Supabase. Die Daten
          liegen auf Servern in Frankfurt am Main. Beim Laden von Inhalten und Bildern wird Ihre
          IP-Adresse technisch bedingt an Supabase übermittelt. Rechtsgrundlage ist Art. 6 Abs. 1
          lit. f DSGVO. Mit Supabase besteht ein Vertrag zur Auftragsverarbeitung, der die
          EU-Standardvertragsklauseln einschließt.
        </p>

        <h2>5. Anmeldung im Verwaltungsbereich</h2>
        <p>
          Der Verwaltungsbereich ist nur für Mitglieder des Vorstands bestimmt. Bei der Anmeldung
          werden E-Mail-Adresse und Passwort über Supabase geprüft; anschließend wird ein
          Anmelde-Token im lokalen Speicher des Browsers abgelegt. Das ist für die Anmeldung
          technisch erforderlich. Für Besucherinnen und Besucher der öffentlichen Seiten wird nichts
          im Browser gespeichert.
        </p>

        <h2>6. Newsletter</h2>
        <p>
          Wenn Sie sich für unseren Newsletter anmelden, speichern wir Ihre E-Mail-Adresse sowie den
          Zeitpunkt der Anmeldung und der Bestätigung. Die Anmeldung erfolgt im
          Double-Opt-in-Verfahren: Sie erhalten zunächst eine E-Mail mit einem Bestätigungslink, und
          erst nach dessen Aufruf werden Sie in den Verteiler aufgenommen. Nicht bestätigte
          Anmeldungen löschen wir.
        </p>
        <p>
          Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO). Sie können die
          Einwilligung jederzeit widerrufen, zum Beispiel über den Abmeldelink in jeder
          Newsletter-E-Mail oder per E-Mail an uns. Nach der Abmeldung löschen wir Ihre
          E-Mail-Adresse aus dem Verteiler.
        </p>
        <p>
          Für den Versand nutzen wir den Dienst Resend (Plus Five Five, Inc., USA). Dabei wird Ihre
          E-Mail-Adresse an Resend übermittelt. Die Übermittlung in die USA erfolgt auf Grundlage
          der EU-Standardvertragsklauseln; mit Resend besteht ein Vertrag zur Auftragsverarbeitung.
        </p>

        <h2>7. Kontakt per E-Mail</h2>
        <p>
          Wenn Sie uns per E-Mail schreiben, verarbeiten wir Ihre Angaben, um Ihre Anfrage zu
          beantworten (Art. 6 Abs. 1 lit. f DSGVO). Wir löschen die Daten, sobald sie dafür nicht
          mehr benötigt werden und keine gesetzlichen Aufbewahrungspflichten bestehen.
        </p>

        <h2>8. Ihre Rechte</h2>
        <p>Sie haben jederzeit das Recht auf</p>
        <ul>
          <li>Auskunft über Ihre bei uns gespeicherten Daten (Art. 15 DSGVO),</li>
          <li>Berichtigung unrichtiger Daten (Art. 16 DSGVO),</li>
          <li>Löschung (Art. 17 DSGVO) und Einschränkung der Verarbeitung (Art. 18 DSGVO),</li>
          <li>Datenübertragbarkeit (Art. 20 DSGVO),</li>
          <li>
            Widerspruch gegen Verarbeitungen, die auf Art. 6 Abs. 1 lit. f DSGVO beruhen (Art. 21
            DSGVO),
          </li>
          <li>
            Widerruf einer erteilten Einwilligung mit Wirkung für die Zukunft (Art. 7 Abs. 3 DSGVO).
          </li>
        </ul>
        <p>
          Wenden Sie sich dazu einfach per E-Mail an uns. Außerdem können Sie sich bei einer
          Datenschutz-Aufsichtsbehörde beschweren. Für uns zuständig ist das Unabhängige
          Datenschutzzentrum Saarland, Fritz-Dobisch-Straße 12, 66111 Saarbrücken.
        </p>

        <p class="muted">Stand: Dezember 2026</p>
      </article>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Datenschutz {
  protected readonly email = environment.contactEmail;

  constructor() {
    inject(SeoService).set({ title: 'Datenschutz', path: '/datenschutz' });
  }
}
