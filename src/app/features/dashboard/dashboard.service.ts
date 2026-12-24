import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { DrinkType, EventType, Units } from '../../core/domain/drink';
import { withCsrfHeader } from '../../core/http/csrf';
import { Theme } from '../../core/theme/theme.service';

export interface RecentEvent {
  drinkType: DrinkType;
  eventType: EventType;
  createdAt: string;
}

export interface DrinkTypeCount {
  drinkType: DrinkType;
  count: number;
}

export interface Preferences {
  defaultDrinkType: DrinkType;
  units: Units;
  /** Palette for pages that declare no theme of their own. */
  theme: Theme;
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);

  getRecentEvents(): Observable<RecentEvent[]> {
    return this.http.get<RecentEvent[]>('/api/events/recent', { withCredentials: true });
  }

  getSummary(): Observable<DrinkTypeCount[]> {
    return this.http.get<DrinkTypeCount[]>('/api/events/summary', { withCredentials: true });
  }

  getPreferences(): Observable<Preferences> {
    return this.http.get<Preferences>('/api/preferences', { withCredentials: true });
  }

  updatePreferences(update: Partial<Preferences>): Observable<Preferences> {
    return this.http.patch<Preferences>('/api/preferences', update, withCsrfHeader());
  }
}
