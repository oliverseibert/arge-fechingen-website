import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService, ROLE_LABELS } from '../../../core/auth.service';

/** Eigenes Profil: Anzeigename ändern, Link zum Passwortwechsel. */
@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h1>Mein Profil</h1>

    <section class="card profile" aria-labelledby="profile-title">
      <h2 id="profile-title" class="visually-hidden">Profildaten</h2>
      <dl>
        <dt>E-Mail-Adresse</dt>
        <dd>{{ auth.profile()?.email }}</dd>
        <dt>Rolle</dt>
        <dd>{{ roleLabel() }}</dd>
      </dl>

      <form [formGroup]="form" (ngSubmit)="save()">
        <div class="form-field">
          <label for="profile-name">Name</label>
          <input
            id="profile-name"
            type="text"
            formControlName="name"
            autocomplete="name"
            maxlength="100"
            aria-describedby="profile-name-hint"
          />
          <span id="profile-name-hint" class="hint"
            >Wird in der Verwaltung und öffentlich als Verfasser Ihrer Beiträge angezeigt. Bleibt
            das Feld leer, steht dort kein Verfasser.</span
          >
        </div>
        <button type="submit" class="btn" [disabled]="saving() || form.pristine">
          {{ saving() ? 'Wird gespeichert …' : 'Name speichern' }}
        </button>
      </form>
    </section>

    @if (message()) {
      <p class="alert alert-success" role="status">{{ message() }}</p>
    }
    @if (error()) {
      <p class="alert alert-error" role="alert">{{ error() }}</p>
    }

    <p class="password">
      <a routerLink="/admin/passwort-setzen">Passwort ändern</a>
    </p>
  `,
  styles: `
    .profile {
      max-width: 36rem;
    }
    dl {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: var(--space-1) var(--space-3);
      margin: 0 0 var(--space-3);
    }
    dt {
      font-weight: 600;
    }
    dd {
      margin: 0;
      overflow-wrap: anywhere;
    }
    .password {
      margin-top: var(--space-4);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePage {
  protected readonly auth = inject(AuthService);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', Validators.maxLength(100)],
  });
  protected readonly saving = signal(false);
  protected readonly message = signal('');
  protected readonly error = signal('');

  constructor() {
    // Formular mit dem geladenen Profil füllen, solange nichts eingegeben wurde
    effect(() => {
      const name = this.auth.profile()?.name ?? '';
      if (this.form.pristine) this.form.reset({ name });
    });
  }

  protected roleLabel(): string {
    const role = this.auth.role();
    return role ? ROLE_LABELS[role] : '';
  }

  protected async save(): Promise<void> {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.message.set('');
    this.error.set('');
    try {
      await this.auth.updateOwnName(this.form.getRawValue().name);
      this.form.reset({ name: this.auth.profile()?.name ?? '' });
      this.message.set('Der Name wurde gespeichert.');
    } catch {
      this.error.set('Der Name konnte nicht gespeichert werden.');
    } finally {
      this.saving.set(false);
    }
  }
}
