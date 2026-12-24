import { isPlatformBrowser } from '@angular/common';
import { toObservable } from '@angular/core/rxjs-interop';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { filter, map, of, take } from 'rxjs';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  // Server-side there is no session to read, so AuthService reports null right
  // away. Redirecting on that would make SSR serialize the calculator at
  // /dashboard and flash it to a signed-in user; the guarded page renders its
  // own empty shell instead (its data all arrives via client requests) and the
  // browser makes the real decision after hydration.
  if (!isPlatformBrowser(platformId)) {
    return of(true);
  }

  return toObservable(authService.currentUser).pipe(
    filter((user) => user !== undefined),
    take(1),
    map((user) => (user === null ? router.parseUrl('/french-press') : true))
  );
};
