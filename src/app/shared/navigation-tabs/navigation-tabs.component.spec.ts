import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { NavigationTabsComponent } from './navigation-tabs.component';

@Component({ selector: 'app-test-stub', template: '' })
class TestStubComponent {}

describe('NavigationTabsComponent', () => {
  let router: Router;
  let authService: AuthService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavigationTabsComponent],
      providers: [
        provideRouter([
          { path: 'french-press', component: TestStubComponent },
          { path: 'matcha', component: TestStubComponent },
          { path: 'espresso', component: TestStubComponent },
          { path: 'cocktails', component: TestStubComponent },
          { path: 'dashboard', component: TestStubComponent },
        ]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    authService = TestBed.inject(AuthService);
  });

  function signIn(): void {
    authService.currentUser.set({
      id: 1,
      email: 'a@example.com',
      displayName: 'Ada',
      firstName: 'Ada',
      lastName: null,
    });
  }

  function tabLabels(element: HTMLElement): string[] {
    return Array.from(element.querySelectorAll('[role="tab"]')).map(
      (tab) => tab.textContent?.trim() ?? ''
    );
  }

  it('should create the component', () => {
    const fixture = TestBed.createComponent(NavigationTabsComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders a role="tablist" with 4 role="tab" links', async () => {
    const fixture = TestBed.createComponent(NavigationTabsComponent);
    await router.navigateByUrl('/french-press');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('[role="tablist"]')).toBeTruthy();
    expect(compiled.querySelectorAll('[role="tab"]').length).toBe(4);
  });

  it('marks the tab for the active route as aria-selected true', async () => {
    const fixture = TestBed.createComponent(NavigationTabsComponent);
    await router.navigateByUrl('/matcha');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const selected = compiled.querySelectorAll('[aria-selected="true"]');
    expect(selected.length).toBe(1);
    expect(selected[0].textContent).toContain('Matcha');
  });

  it('marks inactive tabs as aria-selected false', async () => {
    const fixture = TestBed.createComponent(NavigationTabsComponent);
    await router.navigateByUrl('/matcha');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const unselected = compiled.querySelectorAll('[aria-selected="false"]');
    expect(unselected.length).toBe(3);
  });

  it('hides the home tab while the auth state is still resolving', async () => {
    const fixture = TestBed.createComponent(NavigationTabsComponent);
    await router.navigateByUrl('/french-press');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-icon')).toBeNull();
  });

  it('hides the home tab from a signed-out visitor', async () => {
    authService.currentUser.set(null);
    const fixture = TestBed.createComponent(NavigationTabsComponent);
    await router.navigateByUrl('/french-press');
    fixture.detectChanges();

    expect(tabLabels(fixture.nativeElement)).not.toContain('Dashboard');
  });

  it('puts the home tab first, ahead of the calculators', async () => {
    signIn();
    const fixture = TestBed.createComponent(NavigationTabsComponent);
    await router.navigateByUrl('/french-press');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const tabs = Array.from(compiled.querySelectorAll<HTMLAnchorElement>('[role="tab"]'));
    expect(tabs).toHaveLength(5);
    expect(tabs[0].getAttribute('href')).toBe('/dashboard');
    expect(tabLabels(compiled).slice(1)).toEqual([
      'French Press',
      'Matcha',
      'Espresso',
      'Cocktails',
    ]);
  });

  it('gives the icon-only home tab an accessible name', async () => {
    signIn();
    const fixture = TestBed.createComponent(NavigationTabsComponent);
    await router.navigateByUrl('/french-press');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const home = compiled.querySelector<HTMLAnchorElement>('[role="tab"]');
    expect(home?.getAttribute('aria-label')).toBe('Home');
    expect(home?.getAttribute('title')).toBe('Home');
  });

  it('renders the home tab as an icon rather than a text label', async () => {
    signIn();
    const fixture = TestBed.createComponent(NavigationTabsComponent);
    await router.navigateByUrl('/french-press');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const home = compiled.querySelector('[role="tab"]');
    expect(home?.querySelector('app-icon')).toBeTruthy();
    expect(home?.querySelector('.nav-tab-label')).toBeNull();
  });

  it('keeps arrow-key navigation working across the home tab', async () => {
    signIn();
    const fixture = TestBed.createComponent(NavigationTabsComponent);
    await router.navigateByUrl('/french-press');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const tabs = compiled.querySelectorAll<HTMLElement>('[role="tab"]');
    const event = new KeyboardEvent('keydown', { key: 'ArrowRight' });
    Object.defineProperty(event, 'currentTarget', { value: tabs[0] });

    fixture.componentInstance.onKeydown(event, 0);

    expect(document.activeElement).toBe(tabs[1]);
  });

  it('wraps backwards from the home tab to the last calculator', async () => {
    signIn();
    const fixture = TestBed.createComponent(NavigationTabsComponent);
    await router.navigateByUrl('/french-press');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const tabs = compiled.querySelectorAll<HTMLElement>('[role="tab"]');
    const event = new KeyboardEvent('keydown', { key: 'ArrowLeft' });
    Object.defineProperty(event, 'currentTarget', { value: tabs[0] });

    fixture.componentInstance.onKeydown(event, 0);

    expect(document.activeElement).toBe(tabs[4]);
  });

  it('moves focus to the next tab on ArrowRight', async () => {
    const fixture = TestBed.createComponent(NavigationTabsComponent);
    await router.navigateByUrl('/french-press');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const tabs = compiled.querySelectorAll<HTMLElement>('[role="tab"]');
    const event = new KeyboardEvent('keydown', { key: 'ArrowRight' });
    Object.defineProperty(event, 'currentTarget', { value: tabs[0] });

    fixture.componentInstance.onKeydown(event, 0);

    expect(document.activeElement).toBe(tabs[1]);
  });
});
