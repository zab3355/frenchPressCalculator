import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    // Resolves to the dashboard or the calculator depending on who is signed in;
    // see HomeComponent for why this is a component and not a redirect.
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'french-press',
    loadComponent: () =>
      import('./features/french-press/french-press.component').then((m) => m.FrenchPressComponent),
    data: { theme: 'french-press' },
  },
  {
    path: 'matcha',
    loadComponent: () =>
      import('./features/matcha/matcha.component').then((m) => m.MatchaComponent),
    data: { theme: 'matcha' },
  },
  {
    path: 'espresso',
    loadComponent: () =>
      import('./features/espresso/espresso.component').then((m) => m.EspressoComponent),
    data: { theme: 'espresso' },
  },
  {
    path: 'cocktails',
    loadComponent: () =>
      import('./features/cocktails/cocktails.component').then((m) => m.CocktailsComponent),
    data: { theme: 'cocktails' },
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
  },
  { path: '**', redirectTo: 'french-press' },
];
