/**
 * The drink vocabulary shared by the router, the theme service, event tracking
 * and the preferences API. These strings are the API's wire values, so they are
 * declared once here rather than restated at each boundary.
 */
export const DRINK_TYPES = ['french-press', 'espresso', 'matcha', 'cocktails'] as const;

export type DrinkType = (typeof DRINK_TYPES)[number];

export const DRINK_LABELS: Record<DrinkType, string> = {
  'french-press': 'French Press',
  espresso: 'Espresso',
  matcha: 'Matcha',
  cocktails: 'Cocktails',
};

export type EventType = 'VIEW' | 'CALCULATE';

export type Units = 'metric' | 'imperial';
