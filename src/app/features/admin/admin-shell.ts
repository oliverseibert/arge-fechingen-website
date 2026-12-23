import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService, ROLE_LABELS } from '../../core/auth.service';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-admin-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="container admin">
      <aside class="side">
        <div class="user">
          @if (auth.profile()?.name) {
            <strong class="name">{{ auth.profile()?.name }}</strong>
          }
          <span class="email">{{ emailLocal() }}<wbr />{{ emailDomain() }}</span>
          <span class="badge">{{ roleLabel() }}</span>
        </div>
        <nav aria-label="Admin-Navigation">
          <ul>
            <li>
              <a
                routerLink="/admin"
                [routerLinkActiveOptions]="{ exact: true }"
                routerLinkActive="active"
                ariaCurrentWhenActive="page"
                >Übersicht</a
              >
            </li>
            <li>
              <a routerLink="/admin/news" routerLinkActive="active" ariaCurrentWhenActive="page"
                >News</a
              >
            </li>
            <li>
              <a routerLink="/admin/termine" routerLinkActive="active" ariaCurrentWhenActive="page"
                >Termine</a
              >
            </li>
            @if (auth.isAdmin()) {
              <li>
                <a
                  routerLink="/admin/newsletter"
                  routerLinkActive="active"
                  ariaCurrentWhenActive="page"
                  >Newsletter-Abos</a
                >
              </li>
              <li>
                <a
                  routerLink="/admin/benutzer"
                  routerLinkActive="active"
                  ariaCurrentWhenActive="page"
                  >Benutzer</a
                >
              </li>
              <li>
                <a
                  routerLink="/admin/einstellungen"
                  routerLinkActive="active"
                  ariaCurrentWhenActive="page"
                  >Einstellungen</a
                >
              </li>
            }
            <li>
              <a routerLink="/admin/profil" routerLinkActive="active" ariaCurrentWhenActive="page"
                >Mein Profil</a
              >
            </li>
          </ul>
        </nav>
        <button type="button" class="btn btn-secondary btn-small" (click)="logout()">
          Abmelden
        </button>
      </aside>
      <section class="content">
        <router-outlet />
      </section>
    </div>
  `,
  styles: `
    .admin {
      display: grid;
      gap: var(--space-4);
      padding-block: var(--space-5) var(--space-6);
      @media (min-width: 56rem) {
        grid-template-columns: 14rem minmax(0, 1fr);
      }
    }
    .side {
      align-self: start;
      background: var(--color-card);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow);
      padding: var(--space-3);
      @media (min-width: 56rem) {
        position: sticky;
        top: calc(var(--header-height) + var(--space-3));
      }
    }
    .user {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--space-1);
      margin-bottom: var(--space-3);
    }
    .name {
      overflow-wrap: anywhere;
    }
    .email {
      font-size: 0.85rem;
      color: var(--color-text-muted);
      overflow-wrap: anywhere;
    }
    ul {
      list-style: none;
      margin: 0 0 var(--space-3);
      padding: 0;
    }
    nav a {
      display: block;
      padding: 0.55rem 0.9rem;
      border-radius: 999px;
      text-decoration: none;
      font-weight: 500;
      color: var(--color-text);
      &:hover {
        background: var(--color-surface);
        color: var(--color-primary-ink);
      }
      &.active {
        background: var(--color-accent);
        color: var(--color-primary-ink);
        font-weight: 600;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminShell {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  constructor() {
    inject(SeoService).set({ title: 'Verwaltung', noindex: true });
    // Beim Öffnen und bei jedem Seitenwechsel im Verwaltungsbereich
    void this.auth.touchActivity();
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationEnd) void this.auth.touchActivity();
    });
  }

  // Umbruch nur vor dem @, nicht mitten in der Adresse
  protected emailLocal(): string {
    const email = this.auth.profile()?.email ?? '';
    const at = email.indexOf('@');
    return at < 0 ? email : email.slice(0, at);
  }

  protected emailDomain(): string {
    const email = this.auth.profile()?.email ?? '';
    const at = email.indexOf('@');
    return at < 0 ? '' : email.slice(at);
  }

  protected roleLabel(): string {
    const role = this.auth.role();
    return role ? ROLE_LABELS[role] : '';
  }

  protected async logout(): Promise<void> {
    await this.auth.signOut();
    await this.router.navigateByUrl('/admin/login');
  }
}
