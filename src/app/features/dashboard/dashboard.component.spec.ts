import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { ThemeService } from '../../core/theme/theme.service';
import { DashboardComponent } from './dashboard.component';
import { DashboardService } from './dashboard.service';

const PREFERENCES = { defaultDrinkType: 'french-press', units: 'metric', theme: 'french-press' };

describe('DashboardComponent', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let themeService: ThemeService;
  let authService: AuthService;
  let dashboardService: {
    getRecentEvents: ReturnType<typeof vi.fn>;
    getSummary: ReturnType<typeof vi.fn>;
    getPreferences: ReturnType<typeof vi.fn>;
    updatePreferences: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    dashboardService = {
      getRecentEvents: vi.fn(() =>
        of([{ drinkType: 'french-press', eventType: 'VIEW', createdAt: '2026-08-27T00:00:00Z' }])
      ),
      getSummary: vi.fn(() => of([{ drinkType: 'french-press', count: 3 }])),
      getPreferences: vi.fn(() => of({ ...PREFERENCES })),
      updatePreferences: vi.fn(() => of({ ...PREFERENCES })),
    };

    TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        { provide: DashboardService, useValue: dashboardService },
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });

    fixture = TestBed.createComponent(DashboardComponent);
    themeService = TestBed.inject(ThemeService);
    authService = TestBed.inject(AuthService);
  });

  afterEach(() => {
    delete document.documentElement.dataset['theme'];
  });

  it('loads and displays recent events, summary, and preferences on init', () => {
    fixture.detectChanges();

    expect(dashboardService.getRecentEvents).toHaveBeenCalled();
    expect(dashboardService.getSummary).toHaveBeenCalled();
    expect(dashboardService.getPreferences).toHaveBeenCalled();

    const component = fixture.componentInstance;
    expect(component.recentEvents()).toHaveLength(1);
    expect(component.summary()).toHaveLength(1);
    expect(component.defaultDrinkTypeControl.value).toBe('french-press');
    expect(component.loadingRecent()).toBe(false);
    expect(component.loadingSummary()).toBe(false);
    expect(component.loadingPreferences()).toBe(false);
  });

  it('shows empty-state copy when there are no recent events', () => {
    dashboardService.getRecentEvents.mockReturnValue(of([]));

    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No activity yet');
  });

  it('stops the recent-activity loading state when the request errors', () => {
    dashboardService.getRecentEvents.mockReturnValue(throwError(() => new Error('network error')));

    fixture.detectChanges();

    expect(fixture.componentInstance.loadingRecent()).toBe(false);
  });

  it('saves preferences when the units control changes', () => {
    fixture.detectChanges();

    fixture.componentInstance.unitsControl.setValue('imperial');

    expect(dashboardService.updatePreferences).toHaveBeenCalledWith({ units: 'imperial' });
  });

  it('identifies itself as the home page', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.eyebrow')?.textContent?.trim()).toBe('Home');
  });

  describe('greeting', () => {
    it('greets the signed-in user by name', () => {
      authService.currentUser.set({
        id: 1,
        email: 'ada@example.com',
        displayName: 'Ada Lovelace',
        firstName: 'Ada',
        lastName: 'Lovelace',
      });

      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.dashboard-greeting')?.textContent).toContain(
        'Hi Ada Lovelace'
      );
    });

    it('omits the greeting while the auth state is still resolving', () => {
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.dashboard-greeting')).toBeNull();
    });
  });

  describe('default drink call to action', () => {
    it('links to the saved default drink', () => {
      dashboardService.getPreferences.mockReturnValue(
        of({ ...PREFERENCES, defaultDrinkType: 'matcha' })
      );

      fixture.detectChanges();

      const cta = fixture.nativeElement.querySelector('.dashboard-cta');
      expect(cta?.getAttribute('href')).toBe('/matcha');
      expect(cta?.textContent).toContain('Matcha');
    });

    it('is withheld until the preference is known', () => {
      dashboardService.getPreferences.mockReturnValue(throwError(() => new Error('nope')));

      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.dashboard-cta')).toBeNull();
    });
  });

  describe('theme preference', () => {
    it('applies the stored theme when preferences load', () => {
      dashboardService.getPreferences.mockReturnValue(of({ ...PREFERENCES, theme: 'matcha' }));
      const setPreferredTheme = vi.spyOn(themeService, 'setPreferredTheme');

      fixture.detectChanges();

      expect(fixture.componentInstance.themeControl.value).toBe('matcha');
      expect(setPreferredTheme).toHaveBeenCalledWith('matcha');
    });

    it('saves and applies a newly chosen theme', () => {
      const setPreferredTheme = vi.spyOn(themeService, 'setPreferredTheme');
      fixture.detectChanges();

      fixture.componentInstance.themeControl.setValue('cocktails');

      expect(dashboardService.updatePreferences).toHaveBeenCalledWith({ theme: 'cocktails' });
      expect(setPreferredTheme).toHaveBeenCalledWith('cocktails');
    });
  });

  describe('save status', () => {
    it('starts idle', () => {
      fixture.detectChanges();

      expect(fixture.componentInstance.saveState()).toBe('idle');
    });

    it('reports success after a preference is saved', () => {
      fixture.detectChanges();

      fixture.componentInstance.unitsControl.setValue('imperial');
      fixture.detectChanges();

      expect(fixture.componentInstance.saveState()).toBe('saved');
      expect(fixture.nativeElement.querySelector('.dashboard-save-status')?.textContent).toContain(
        'Saved'
      );
    });

    it('reports a failure instead of failing silently', () => {
      dashboardService.updatePreferences.mockReturnValue(
        throwError(() => new Error('network error'))
      );
      fixture.detectChanges();

      fixture.componentInstance.unitsControl.setValue('imperial');
      fixture.detectChanges();

      expect(fixture.componentInstance.saveState()).toBe('error');
      expect(fixture.nativeElement.querySelector('.dashboard-save-status')?.textContent).toContain(
        "Couldn't save"
      );
    });

    it('announces the save status to assistive technology', () => {
      fixture.detectChanges();

      fixture.componentInstance.unitsControl.setValue('imperial');
      fixture.detectChanges();

      const status = fixture.nativeElement.querySelector('.dashboard-save-status');
      expect(status?.getAttribute('role')).toBe('status');
      expect(status?.getAttribute('aria-live')).toBe('polite');
    });
  });
});
