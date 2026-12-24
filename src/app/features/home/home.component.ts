import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, effect, inject, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

/**
 * The root URL means different things to different visitors: a signed-in user
 * wants their dashboard, everyone else wants the calculator.
 *
 * This is a component rather than a `redirectTo` or a redirecting guard for two
 * reasons. The destination depends on /api/me, which a synchronous redirect
 * cannot wait for; and a redirecting root makes Angular's server-route matcher
 * follow the redirect into the prerender catch-all, baking the calculator into
 * `/` for every visitor.
 *
 * The navigation is browser-only for the same reason: server-side there is no
 * session to read, so AuthService reports `null` straight away and SSR would
 * serialize the calculator at `/` — flashing it to a signed-in user before the
 * browser could move them to their dashboard. On the server this renders only
 * the loading state, and the real decision happens after hydration.
 */
@Component({
  selector: 'app-home',
  template: `
    <p class="home-loading" role="status" aria-live="polite">Loading your French Press…</p>
  `,
  styles: `
    .home-loading {
      color: var(--ink-700);
      padding: 3rem 1rem;
      text-align: center;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  constructor() {
    effect(() => {
      const user = this.authService.currentUser();

      // `undefined` means /api/me has not answered yet — deciding now would send
      // a signed-in user to the calculator.
      if (user === undefined || !isPlatformBrowser(this.platformId)) {
        return;
      }

      this.router.navigateByUrl(user ? '/dashboard' : '/french-press');
    });
  }
}
