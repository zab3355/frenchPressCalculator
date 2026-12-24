import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  BrewCalculation,
  FrenchPressCalculatorService,
} from '../../core/calculator/french-press-calculator.service';
import { validatedControl } from '../../core/forms/validated-control';
import { EventTrackingService } from '../../core/services/event-tracking.service';
import { clamp } from '../../core/utils/clamp';
import { formatDecimal } from '../../core/utils/number-formatter';
import { PulseOnChangeDirective } from '../../shared/pulse-on-change/pulse-on-change.directive';
import { ScrollRevealDirective } from '../../shared/scroll-reveal/scroll-reveal.directive';

const INITIAL_GRAMS = 45;

@Component({
  selector: 'app-french-press',
  imports: [ReactiveFormsModule, ScrollRevealDirective, PulseOnChangeDirective],
  templateUrl: './french-press.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FrenchPressComponent implements OnInit {
  private readonly calculator = inject(FrenchPressCalculatorService);
  private readonly eventTracking = inject(EventTrackingService);

  readonly gramsPerCup = this.calculator.gramsPerCup;
  readonly cupMilliliters = this.calculator.cupMilliliters;
  readonly minCups = 0.25;
  readonly maxCups = 6;
  readonly minGrams = this.minCups * this.gramsPerCup;
  readonly maxGrams = this.maxCups * this.gramsPerCup;

  readonly coffeeInput = new FormControl<number | null>(INITIAL_GRAMS, {
    validators: [Validators.required, Validators.min(this.minGrams), Validators.max(this.maxGrams)],
  });

  private readonly coffee = validatedControl(this.coffeeInput, {
    requiredMessage: 'Add how many grams of coffee you have.',
    minMessage: `Use at least ${this.minGrams.toFixed(2)}g for about ${this.minCups} cup.`,
    maxMessage: `This french press holds up to ${this.maxCups} cups. Use ${Math.floor(this.maxGrams)}g or less.`,
  });

  readonly hasInteracted = this.coffee.interacted;
  readonly shouldShowErrors = this.coffee.showErrors;
  readonly validationMessage = this.coffee.message;

  readonly calculation = signal<BrewCalculation | null>(this.calculator.calculate(INITIAL_GRAMS));

  readonly displayGrams = computed(() => formatDecimal(this.calculation()?.coffeeGrams));
  readonly displayCups = computed(() => formatDecimal(this.calculation()?.cups));
  readonly displayLiters = computed(() => formatDecimal(this.calculation()?.liters));

  readonly fillPercent = computed(() =>
    clamp(((this.calculation()?.cups ?? 0) / this.maxCups) * 100, 8, 95)
  );

  ngOnInit(): void {
    this.eventTracking.record('french-press', 'VIEW');
  }

  onSubmit(): void {
    this.coffee.markInteracted();
    this.tryCalculate();
    this.eventTracking.record('french-press', 'CALCULATE');
  }

  setQuickAmount(grams: number): void {
    this.coffeeInput.setValue(grams);
    this.coffee.markInteracted();
    this.tryCalculate();
  }

  private tryCalculate(): void {
    const grams = this.coffeeInput.value;

    if (grams === null || this.coffeeInput.invalid) {
      this.calculation.set(null);
      return;
    }

    this.calculation.set(this.calculator.calculate(grams));
  }
}
