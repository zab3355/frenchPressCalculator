import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  EspressoCalculation,
  EspressoCalculatorService,
  EspressoRatioStyle,
} from '../../core/calculator/espresso-calculator.service';
import { validatedControl } from '../../core/forms/validated-control';
import { EventTrackingService } from '../../core/services/event-tracking.service';
import { clamp } from '../../core/utils/clamp';
import { formatDecimal } from '../../core/utils/number-formatter';
import { PulseOnChangeDirective } from '../../shared/pulse-on-change/pulse-on-change.directive';
import { ScrollRevealDirective } from '../../shared/scroll-reveal/scroll-reveal.directive';

const INITIAL_DOSE_GRAMS = 18;
const INITIAL_RATIO: EspressoRatioStyle = 'normale';
const MAX_YIELD_RATIO = 3;

@Component({
  selector: 'app-espresso',
  imports: [ReactiveFormsModule, ScrollRevealDirective, PulseOnChangeDirective],
  templateUrl: './espresso.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EspressoComponent implements OnInit {
  private readonly calculator = inject(EspressoCalculatorService);
  private readonly eventTracking = inject(EventTrackingService);

  readonly minDose = 7;
  readonly maxDose = 20;

  readonly doseInput = new FormControl<number | null>(INITIAL_DOSE_GRAMS, {
    validators: [Validators.required, Validators.min(this.minDose), Validators.max(this.maxDose)],
  });
  readonly ratioInput = new FormControl<EspressoRatioStyle>(INITIAL_RATIO, { nonNullable: true });

  private readonly dose = validatedControl(this.doseInput, {
    requiredMessage: 'Add how many grams of coffee you are dosing.',
    minMessage: `Use at least ${this.minDose}g for a reliable shot.`,
    maxMessage: `Keep the dose at ${this.maxDose}g or less for a standard basket.`,
  });

  readonly hasInteracted = this.dose.interacted;
  readonly shouldShowErrors = this.dose.showErrors;
  readonly validationMessage = this.dose.message;

  readonly calculation = signal<EspressoCalculation | null>(
    this.calculator.calculate(INITIAL_DOSE_GRAMS, INITIAL_RATIO)
  );

  readonly displayYield = computed(() => formatDecimal(this.calculation()?.yieldGrams));

  readonly fillPercent = computed(() =>
    clamp(((this.calculation()?.yieldGrams ?? 0) / (this.maxDose * MAX_YIELD_RATIO)) * 100, 15, 90)
  );

  constructor() {
    this.ratioInput.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.tryCalculate());
  }

  ngOnInit(): void {
    this.eventTracking.record('espresso', 'VIEW');
  }

  onSubmit(): void {
    this.dose.markInteracted();
    this.tryCalculate();
    this.eventTracking.record('espresso', 'CALCULATE');
  }

  setQuickDose(doseGrams: number): void {
    this.doseInput.setValue(doseGrams);
    this.dose.markInteracted();
    this.tryCalculate();
  }

  private tryCalculate(): void {
    const dose = this.doseInput.value;

    if (dose === null || this.doseInput.invalid) {
      this.calculation.set(null);
      return;
    }

    this.calculation.set(this.calculator.calculate(dose, this.ratioInput.value));
  }
}
