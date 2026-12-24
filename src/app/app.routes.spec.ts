import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { RenderMode } from '@angular/ssr';
import { AuthService } from './core/auth/auth.service';
import { routes } from './app.routes';
import { serverRoutes } from './app.routes.server';

describe('root route', () => {
  let router: Router;
  let authService: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    });

    router = TestBed.inject(Router);
    authService = TestBed.inject(AuthService);
  });

  it('sends a signed-in user from / to their dashboard', async () => {
    authService.currentUser.set({
      id: 1,
      email: 'a@example.com',
      displayName: 'Ada',
      firstName: 'Ada',
      lastName: null,
    });

    const harness = await RouterTestingHarness.create('/');
    await harness.fixture.whenStable();

    expect(router.url).toBe('/dashboard');
  });

  it('sends a signed-out visitor from / to the french press calculator', async () => {
    authService.currentUser.set(null);

    const harness = await RouterTestingHarness.create('/');
    await harness.fixture.whenStable();

    expect(router.url).toBe('/french-press');
  });

  it('holds at / while the auth state is unresolved rather than guessing', async () => {
    const harness = await RouterTestingHarness.create('/');
    await harness.fixture.whenStable();

    expect(router.url).toBe('/');
  });
});

describe('server routes', () => {
  function renderModeFor(path: string): RenderMode | undefined {
    return serverRoutes.find((route) => route.path === path)?.renderMode;
  }

  it('keeps the root out of the prerender catch-all', () => {
    // Prerendering / would bake the calculator into a cached file served to
    // everyone, including signed-in users. Note the dev server still answers /
    // with SSR rather than a bare CSR shell; HomeComponent is what keeps that
    // server render neutral, and its spec covers it.
    expect(renderModeFor('')).toBe(RenderMode.Client);
  });

  it('client-renders the dashboard', () => {
    expect(renderModeFor('dashboard')).toBe(RenderMode.Client);
  });

  it('still prerenders everything else', () => {
    expect(renderModeFor('**')).toBe(RenderMode.Prerender);
  });
});
