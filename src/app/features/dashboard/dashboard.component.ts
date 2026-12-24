import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
  WritableSignal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { greetingName } from '../../core/auth/greeting';
import { DRINK_LABELS, DrinkType, Units } from '../../core/domain/drink';
import { Theme, ThemeService } from '../../core/theme/theme.service';
import { ScrollRevealDirective } from '../../shared/scroll-reveal/scroll-reveal.directive';
import { DashboardService, DrinkTypeCount, Preferences, RecentEvent } from './dashboard.service';

/** Idle until the first save; then the outcome of the most recent one. */
export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

@Component({
  selector: 'app-dashboard',
  imports: [ReactiveFormsModule, DatePipe, RouterLink, ScrollRevealDirective],
  templateUrl: './dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent implements OnInit {
  private readonly dashboardService = inject(DashboardService);
  private readonly themeService = inject(ThemeService);
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  readonly recentEvents = signal<RecentEvent[]>([]);
  readonly summary = signal<DrinkTypeCount[]>([]);
  readonly loadingRecent = signal(true);
  readonly loadingSummary = signal(true);
  readonly loadingPreferences = signal(true);
  readonly saveState = signal<SaveState>('idle');

  /**
   * The saved default drink, or null until it is known — the call to action is
   * withheld rather than guessing a drink the user never chose.
   */
  readonly defaultDrink = signal<DrinkType | null>(null);

  readonly defaultDrinkLabel = computed(() => {
    const drink = this.defaultDrink();
    return drink ? DRINK_LABELS[drink] : null;
  });

  /** Null until /api/me resolves, so the template can omit the greeting. */
  readonly greeting = computed(() => {
    const user = this.authService.currentUser();
    return user ? `Hi ${greetingName(user)}` : null;
  });

  readonly defaultDrinkTypeControl = new FormControl<DrinkType>('french-press', {
    nonNullable: true,
  });
  readonly unitsControl = new FormControl<Units>('metric', { nonNullable: true });
  readonly themeControl = new FormControl<Theme>('french-press', { nonNullable: true });

  ngOnInit(): void {
    this.load(this.dashboardService.getRecentEvents(), this.loadingRecent, (events) =>
      this.recentEvents.set(events)
    );

    this.load(this.dashboardService.getSummary(), this.loadingSummary, (summary) =>
      this.summary.set(summary)
    );

    this.load(this.dashboardService.getPreferences(), this.loadingPreferences, (preferences) =>
      this.applyPreferences(preferences)
    );

    this.defaultDrinkTypeControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((defaultDrinkType) => {
        this.defaultDrink.set(defaultDrinkType);
        this.save({ defaultDrinkType });
      });

    this.unitsControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((units) => this.save({ units }));

    this.themeControl.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((theme) => {
      // Applied straight away so the page reflects the choice even if the save fails.
      this.themeService.setPreferredTheme(theme);
      this.save({ theme });
    });
  }

  /** A failed load clears its spinner and leaves the section empty rather than blocking the page. */
  private load<T>(
    request: Observable<T>,
    loading: WritableSignal<boolean>,
    onValue: (value: T) => void
  ): void {
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (value) => {
        onValue(value);
        loading.set(false);
      },
      error: () => loading.set(false),
    });
  }

  private applyPreferences(preferences: Preferences): void {
    this.defaultDrinkTypeControl.setValue(preferences.defaultDrinkType, { emitEvent: false });
    this.defaultDrink.set(preferences.defaultDrinkType);
    this.unitsControl.setValue(preferences.units, { emitEvent: false });
    this.themeControl.setValue(preferences.theme, { emitEvent: false });
    this.themeService.setPreferredTheme(preferences.theme);
  }

  private save(update: Partial<Preferences>): void {
    this.saveState.set('saving');

    this.dashboardService
      .updatePreferences(update)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.saveState.set('saved'),
        error: () => this.saveState.set('error'),
      });
  }
}
