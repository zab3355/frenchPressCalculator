import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthControlComponent } from './auth-control.component';
import { AuthService } from '../../core/auth/auth.service';
import { CurrentUser } from '../../core/auth/current-user.model';

function user(overrides: Partial<CurrentUser> = {}): CurrentUser {
  return {
    id: 1,
    email: 'ada.lovelace@example.com',
    displayName: null,
    firstName: null,
    lastName: null,
    ...overrides,
  };
}

describe('AuthControlComponent', () => {
  let fixture: ComponentFixture<AuthControlComponent>;
  let authService: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AuthControlComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    fixture = TestBed.createComponent(AuthControlComponent);
    authService = TestBed.inject(AuthService);
  });

  function greetingText(): string {
    return fixture.nativeElement.querySelector('.auth-control-name')?.textContent?.trim() ?? '';
  }

  it('renders nothing while the auth state is still resolving', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.auth-control-signin')).toBeNull();
    expect(fixture.nativeElement.querySelector('.auth-control-link')).toBeNull();
  });

  it('shows a sign-in button when logged out', () => {
    authService.currentUser.set(null);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('.auth-control-signin');
    expect(button?.textContent).toContain('Sign in with Google');
  });

  it('replaces the sign-in button with a greeting once signed in', () => {
    authService.currentUser.set(user({ firstName: 'Ada', lastName: 'Lovelace' }));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.auth-control-signin')).toBeNull();
    expect(greetingText()).toBe('Hi Ada Lovelace');
  });

  it('greets by first name alone when no last name is stored', () => {
    authService.currentUser.set(user({ firstName: 'Ada' }));
    fixture.detectChanges();

    expect(greetingText()).toBe('Hi Ada');
  });

  it('falls back to the display name when no name parts are stored', () => {
    authService.currentUser.set(user({ displayName: 'Grace Hopper' }));
    fixture.detectChanges();

    expect(greetingText()).toBe('Hi Grace Hopper');
  });

  it('links the greeting to the dashboard', () => {
    authService.currentUser.set(user({ firstName: 'Ada' }));
    fixture.detectChanges();

    const link = fixture.nativeElement.querySelector('.auth-control-link');
    expect(link?.getAttribute('href')).toBe('/dashboard');
  });

  it('shows the avatar initial and sign-out button when logged in', () => {
    authService.currentUser.set(user({ firstName: 'Ada', lastName: 'Lovelace' }));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.auth-control-avatar')?.textContent?.trim()).toBe(
      'A'
    );
    expect(fixture.nativeElement.querySelector('.auth-control-signout')).toBeTruthy();
  });

  it('calls authService.login() when the sign-in button is clicked', () => {
    const loginSpy = vi.spyOn(authService, 'login').mockImplementation(() => {});
    authService.currentUser.set(null);
    fixture.detectChanges();

    fixture.nativeElement.querySelector('.auth-control-signin').click();

    expect(loginSpy).toHaveBeenCalled();
  });

  it('calls authService.logout() when the sign-out button is clicked', () => {
    const logoutSpy = vi.spyOn(authService, 'logout').mockImplementation(() => {});
    authService.currentUser.set(user({ firstName: 'Ada' }));
    fixture.detectChanges();

    fixture.nativeElement.querySelector('.auth-control-signout').click();

    expect(logoutSpy).toHaveBeenCalled();
  });
});
