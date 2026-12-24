import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { PLATFORM_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let fixture: ComponentFixture<HomeComponent>;
  let authService: AuthService;
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    });

    authService = TestBed.inject(AuthService);
    navigate = vi
      .spyOn(TestBed.inject(Router), 'navigateByUrl')
      .mockResolvedValue(true) as ReturnType<typeof vi.spyOn>;
    fixture = TestBed.createComponent(HomeComponent);
  });

  it('sends a signed-in user to their dashboard', () => {
    authService.currentUser.set({
      id: 1,
      email: 'a@example.com',
      displayName: 'Ada',
      firstName: 'Ada',
      lastName: null,
    });

    fixture.detectChanges();

    expect(navigate).toHaveBeenCalledWith('/dashboard');
  });

  it('sends a signed-out visitor to the french press calculator', () => {
    authService.currentUser.set(null);

    fixture.detectChanges();

    expect(navigate).toHaveBeenCalledWith('/french-press');
  });

  it('waits for the auth state before choosing a destination', () => {
    fixture.detectChanges();

    expect(navigate).not.toHaveBeenCalled();
  });

  it('shows a loading state, not an empty page, while it waits', () => {
    fixture.detectChanges();

    const status = fixture.nativeElement.querySelector('[role="status"]');
    expect(status?.textContent).toContain('Loading');
  });

  it('renders the loading state without navigating when rendered on the server', () => {
    // On the server AuthService reports `null` immediately, so navigating here
    // would make SSR serialize the calculator at `/` and flash it to a
    // signed-in user before the browser could move them to their dashboard.
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: PLATFORM_ID, useValue: 'server' },
      ],
    });
    const serverNavigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');
    TestBed.inject(AuthService).currentUser.set(null);

    const serverFixture = TestBed.createComponent(HomeComponent);
    serverFixture.detectChanges();

    expect(serverNavigate).not.toHaveBeenCalled();
    expect(serverFixture.nativeElement.querySelector('[role="status"]')?.textContent).toContain(
      'Loading'
    );
  });

  it('navigates once the auth state arrives after first render', () => {
    fixture.detectChanges();
    expect(navigate).not.toHaveBeenCalled();

    authService.currentUser.set(null);
    fixture.detectChanges();

    expect(navigate).toHaveBeenCalledWith('/french-press');
  });
});
