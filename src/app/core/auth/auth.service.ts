import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, EMPTY, of } from 'rxjs';
import { withCsrfHeader } from '../http/csrf';
import { CurrentUser } from './current-user.model';

/**
 * Session state lives server-side (Spring Security). This service just
 * mirrors it: currentUser is `undefined` until the initial /api/me call
 * resolves, then either a CurrentUser or null. The undefined state lets
 * authGuard wait for the real answer instead of redirecting prematurely.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);

  readonly currentUser = signal<CurrentUser | null | undefined>(undefined);

  init(): void {
    if (!isPlatformBrowser(this.platformId)) {
      this.currentUser.set(null);
      return;
    }

    this.http
      .get<CurrentUser>('/api/me', { withCredentials: true })
      .pipe(catchError(() => of(null)))
      .subscribe((user) => this.currentUser.set(user));
  }

  login(): void {
    window.location.href = '/oauth2/authorization/google';
  }

  /**
   * The local session is dropped and the user is moved off any guarded page
   * whether or not the server call succeeds — a failed logout must not leave
   * the UI claiming they are still signed in.
   */
  logout(): void {
    this.http
      .post('/api/auth/logout', null, withCsrfHeader())
      .pipe(catchError(() => EMPTY))
      .subscribe({
        complete: () => {
          this.currentUser.set(null);
          void this.router.navigateByUrl('/french-press');
        },
      });
  }
}
