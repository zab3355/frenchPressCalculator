import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { CurrentUser } from '../../core/auth/current-user.model';
import { greetingInitial, greetingName } from '../../core/auth/greeting';

@Component({
  selector: 'app-auth-control',
  imports: [RouterLink],
  templateUrl: './auth-control.component.html',
  styleUrl: './auth-control.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthControlComponent {
  protected readonly authService = inject(AuthService);

  login(): void {
    this.authService.login();
  }

  logout(): void {
    this.authService.logout();
  }

  protected greeting(user: CurrentUser): string {
    return `Hi ${greetingName(user)}`;
  }

  protected initials(user: CurrentUser): string {
    return greetingInitial(user);
  }
}
