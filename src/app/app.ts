import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  computed,
  inject,
} from '@angular/core';
import { ViewportScroller, isPlatformBrowser } from '@angular/common';
import { Router, RouterOutlet } from '@angular/router';
import { type BeforeSendEvent, inject as injectAnalytics } from '@vercel/analytics';
import { Header } from './layout/header';
import { Footer } from './layout/footer';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer],
  template: `
    <a class="skip-link" href="#inhalt">Zum Inhalt springen</a>
    <div class="progress" [class.active]="navigating()" aria-hidden="true"></div>
    <app-header />
    <main id="inhalt" tabindex="-1">
      <router-outlet (activate)="showPageAtOnce()" />
    </main>
    <app-footer />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }
    main {
      flex: 1;
      outline: none;
    }
    // Dünner Ladebalken, nur wenn ein Seitenwechsel spürbar dauert
    .progress {
      position: fixed;
      inset: 0 0 auto;
      z-index: 90;
      height: 3px;
      background: var(--color-primary);
      transform: scaleX(0);
      transform-origin: left;
      pointer-events: none;
      &.active {
        transform: scaleX(0.9);
        transition: transform 4s 0.3s cubic-bezier(0.1, 0.7, 0.3, 1);
      }
    }
    .skip-link {
      position: absolute;
      left: var(--space-3);
      top: -10rem;
      z-index: 100;
      padding: var(--space-2) var(--space-3);
      background: var(--color-navy);
      color: #fff;
      &:focus {
        top: var(--space-2);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly router = inject(Router);
  private readonly appRef = inject(ApplicationRef);
  private readonly scroller = inject(ViewportScroller);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  protected readonly navigating = computed(() => this.router.currentNavigation() !== null);

  constructor() {
    if (this.isBrowser) {
      redirectAuthLinks();
      injectAnalytics({ beforeSend: withoutPrivateData });
    }
  }

  /**
   * Neue Seite noch vor dem nächsten Bildaufbau füllen und nach oben scrollen. Der Router
   * erledigt beides sonst erst kurz danach, was beim Seitenwechsel als Flackern sichtbar ist.
   */
  protected showPageAtOnce(): void {
    const navigation = this.router.currentNavigation();
    // Erster Aufruf: Inhalt steht schon vom Server da
    if (!this.isBrowser || !navigation?.previousNavigation) return;
    queueMicrotask(() => {
      this.appRef.tick();
      // Zurück/Vor im Browser: Position stellt der Router wieder her
      if (navigation.trigger !== 'popstate') this.scroller.scrollToPosition([0, 0]);
    });
  }
}

/**
 * Statistik datensparsam: Verwaltungsbereich wird nicht gezählt, und Parameter wie
 * Newsletter-Tokens (?token=…) oder Anmelde-Links (#access_token=…) werden vor dem Senden entfernt.
 */
function withoutPrivateData(event: BeforeSendEvent): BeforeSendEvent | null {
  const url = new URL(event.url);
  if (url.pathname.startsWith('/admin')) return null;
  return { ...event, url: url.origin + url.pathname };
}

const AUTH_LINK_TYPES = ['invite', 'recovery', 'signup', 'magiclink'];
const SET_PASSWORD_PATH = '/admin/passwort-setzen';

/** Einladungs-/Reset-Links aus dem Supabase-Dashboard landen auf der Site URL: weiterleiten. */
function redirectAuthLinks(): void {
  if (location.pathname === SET_PASSWORD_PATH || !location.hash) return;
  const params = new URLSearchParams(location.hash.slice(1));
  const isAuthLink =
    (params.has('access_token') && AUTH_LINK_TYPES.includes(params.get('type') ?? '')) ||
    params.has('error_code');
  if (isAuthLink) location.replace(SET_PASSWORD_PATH + location.hash);
}
