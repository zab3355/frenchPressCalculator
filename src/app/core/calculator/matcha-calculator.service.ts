import { Injectable } from '@angular/core';
import { requirePositiveInteger, SERVINGS_MESSAGE } from './guards';

export type MatchaStyle = 'usucha' | 'koicha';

export interface MatchaCalculation {
  servings: number;
  style: MatchaStyle;
  powderGrams: number;
  waterMl: number;
  tempGuidance: string;
}

interface MatchaPreset {
  powderGramsPerServing: number;
  waterMlPerServing: number;
  tempGuidance: string;
}

const MATCHA_PRESETS: Record<MatchaStyle, MatchaPreset> = {
  usucha: {
    powderGramsPerServing: 2,
    waterMlPerServing: 60,
    tempGuidance: 'Whisk with water around 80°C (175°F).',
  },
  koicha: {
    powderGramsPerServing: 4,
    waterMlPerServing: 30,
    tempGuidance: 'Whisk with water around 70°C (160°F).',
  },
};

/** Usucha (thin tea) and koicha (thick tea) use standard per-serving ratios. */
@Injectable({ providedIn: 'root' })
export class MatchaCalculatorService {
  calculate(servings: number, style: MatchaStyle): MatchaCalculation {
    const safeServings = requirePositiveInteger(servings, SERVINGS_MESSAGE);
    const preset = MATCHA_PRESETS[style];

    return {
      servings: safeServings,
      style,
      powderGrams: safeServings * preset.powderGramsPerServing,
      waterMl: safeServings * preset.waterMlPerServing,
      tempGuidance: preset.tempGuidance,
    };
  }
}
