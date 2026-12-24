import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { IconComponent, IconName } from '../icon/icon.component';

interface NavTab {
  path: string;
  label: string;
  /** When set the tab shows this glyph instead of its label, which names it for
   *  assistive technology and as a tooltip. */
  icon?: IconName;
}

/** Signed-in users land here, so it leads the strip the way a home link should. */
const HOME_TAB: NavTab = { path: 'dashboard', label: 'Home', icon: 'home' };

const CALCULATOR_TABS: readonly NavTab[] = [
  { path: 'french-press', label: 'French Press' },
  { path: 'matcha', label: 'Matcha' },
  { path: 'espresso', label: 'Espresso' },
  { path: 'cocktails', label: 'Cocktails' },
];

@Component({
  selector: 'app-navigation-tabs',
  imports: [RouterLink, RouterLinkActive, IconComponent],
  templateUrl: './navigation-tabs.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavigationTabsComponent {
  private readonly authService = inject(AuthService);

  /**
   * The home tab leads the strip for a signed-in user — omitted rather than
   * disabled, so nobody is offered a page authGuard would turn away. It stays
   * hidden while currentUser is still `undefined`.
   */
  readonly tabs = computed<readonly NavTab[]>(() =>
    this.authService.currentUser() ? [HOME_TAB, ...CALCULATOR_TABS] : CALCULATOR_TABS
  );

  onKeydown(event: KeyboardEvent, index: number): void {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') {
      return;
    }

    event.preventDefault();
    const tabElements = (event.currentTarget as HTMLElement)
      .closest('[role="tablist"]')
      ?.querySelectorAll<HTMLElement>('[role="tab"]');

    if (!tabElements?.length) {
      return;
    }

    // Wrap against the rendered tabs, which may or may not include the dashboard.
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    const nextIndex = (index + direction + tabElements.length) % tabElements.length;

    tabElements[nextIndex]?.focus();
  }
}
