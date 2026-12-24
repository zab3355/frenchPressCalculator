import { Injectable } from '@angular/core';
import { requirePositive } from './guards';

export interface BrewCalculation {
  coffeeGrams: number;
  cups: number;
  liters: number;
}

/** Ratio is 15g coffee per 1 US cup of water. */
@Injectable({ providedIn: 'root' })
export class FrenchPressCalculatorService {
  readonly gramsPerCup = 15;
  readonly cupMilliliters = 236.588;

  calculate(coffeeGrams: number): BrewCalculation {
    const grams = requirePositive(coffeeGrams, 'Coffee grams must be greater than 0.');
    const cups = grams / this.gramsPerCup;
    const liters = (cups * this.cupMilliliters) / 1000;

    return {
      coffeeGrams: grams,
      cups,
      liters,
    };
  }
}
