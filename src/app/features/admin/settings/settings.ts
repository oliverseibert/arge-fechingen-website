import { ChangeDetectionStrategy, Component, afterNextRender, inject, signal } from '@angular/core';
import { SettingsService } from '../../../data/settings.service';

/** Einstellungen der Website (nur Admins), z. B. Newsletter an/aus. */
@Component({
  selector: 'app-settings',
  template: `
    <h1>Einstellungen</h1>

    @if (loading()) {
      <p aria-live="polite">Wird geladen …</p>
    } @else {
      <section class="card setting">
        <div>
          <h2 id="newsletter-setting">Newsletter-Anmeldung</h2>
          <p class="muted">
            Zeigt das Anmeldeformular für den Newsletter auf der Seite „Neues“. Ausgeschaltet nimmt
            die Website keine neuen Anmeldungen an; bestehende Abos bleiben erhalten.
          </p>
        </div>
        <label class="switch">
          <input
            type="checkbox"
            role="switch"
            aria-labelledby="newsletter-setting"
            [checked]="newsletterEnabled()"
            [disabled]="saving()"
            (change)="toggleNewsletter($any($event.target).checked)"
          />
          <span>{{ newsletterEnabled() ? 'Eingeschaltet' : 'Ausgeschaltet' }}</span>
        </label>
      </section>
      <p class="muted hint">
        Änderungen sind nach spätestens einer Minute auf der Website sichtbar.
      </p>
    }

    @if (message()) {
      <p class="alert alert-success" role="status">{{ message() }}</p>
    }
    @if (error()) {
      <p class="alert alert-error" role="alert">{{ error() }}</p>
    }
  `,
  styles: `
    .setting {
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-4);
      max-width: 50rem;
      h2 {
        font-size: 1.2rem;
        margin: 0 0 var(--space-1);
      }
      p {
        margin: 0;
      }
    }
    .switch {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      font-weight: 600;
      white-space: nowrap;
      input {
        width: 1.25rem;
        height: 1.25rem;
        accent-color: var(--color-primary);
      }
    }
    .hint {
      margin-top: var(--space-3);
      font-size: 0.9rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Settings {
  private readonly settings = inject(SettingsService);

  protected readonly newsletterEnabled = signal(false);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly message = signal('');
  protected readonly error = signal('');

  constructor() {
    afterNextRender(() => this.load());
  }

  protected async toggleNewsletter(enabled: boolean): Promise<void> {
    this.saving.set(true);
    this.message.set('');
    this.error.set('');
    try {
      const saved = await this.settings.setNewsletterEnabled(enabled);
      this.newsletterEnabled.set(saved.newsletter_enabled);
      this.message.set(
        saved.newsletter_enabled
          ? 'Die Newsletter-Anmeldung ist eingeschaltet.'
          : 'Die Newsletter-Anmeldung ist ausgeschaltet.',
      );
    } catch {
      this.error.set('Die Einstellung konnte nicht gespeichert werden.');
    } finally {
      this.saving.set(false);
    }
  }

  private async load(): Promise<void> {
    try {
      this.newsletterEnabled.set((await this.settings.get()).newsletter_enabled);
    } catch {
      this.error.set('Die Einstellungen konnten nicht geladen werden.');
    } finally {
      this.loading.set(false);
    }
  }
}
