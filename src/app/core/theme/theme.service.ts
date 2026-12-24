import { isPlatformBrowser } from '@angular/common';
import { effect, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { DrinkType } from '../domain/drink';

/** A palette is named after the drink it belongs to. */
export type Theme = DrinkType;

/** DOM write is centralized here so feature components never need to know theming exists. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  readonly currentTheme = signal<Theme>('french-press');

  /**
   * The signed-in user's saved palette. Only routes that declare no theme of
   * their own defer to it, so the calculators keep owning their own look.
   */
  private preferredTheme: Theme | null = null;

  constructor() {
    effect(() => {
      const theme = this.currentTheme();

      if (isPlatformBrowser(this.platformId)) {
        document.documentElement.dataset['theme'] = theme;
      }
    });
  }

  /** Call once from the app shell to start reacting to route changes. */
  init(): void {
    this.applyTheme();

    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(() => this.applyTheme());
  }

  setPreferredTheme(theme: Theme): void {
    this.preferredTheme = theme;
    this.applyTheme();
  }

  private applyTheme(): void {
    const theme = this.routeTheme() ?? this.preferredTheme;

    if (theme) {
      this.currentTheme.set(theme);
    }
  }

  private routeTheme(): Theme | undefined {
    let route = this.router.routerState.snapshot.root;
    while (route.firstChild) {
      route = route.firstChild;
    }

    return route.data['theme'] as Theme | undefined;
  }
}
