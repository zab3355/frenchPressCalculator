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
  MatchaCalculation,
  MatchaCalculatorService,
  MatchaStyle,
} from '../../core/calculator/matcha-calculator.service';
import { validatedControl } from '../../core/forms/validated-control';
import { integerValidator } from '../../core/forms/validators';
import { EventTrackingService } from '../../core/services/event-tracking.service';
import { clamp } from '../../core/utils/clamp';
import { formatDecimal } from '../../core/utils/number-formatter';
import { PulseOnChangeDirective } from '../../shared/pulse-on-change/pulse-on-change.directive';
import { ScrollRevealDirective } from '../../shared/scroll-reveal/scroll-reveal.directive';

const INITIAL_SERVINGS = 1;
const INITIAL_STYLE: MatchaStyle = 'usucha';

@Component({
  selector: 'app-matcha',
  imports: [ReactiveFormsModule, ScrollRevealDirective, PulseOnChangeDirective],
  templateUrl: './matcha.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MatchaComponent implements OnInit {
  private readonly calculator = inject(MatchaCalculatorService);
  private readonly eventTracking = inject(EventTrackingService);

  readonly minServings = 1;
  readonly maxServings = 8;

  readonly servingsInput = new FormControl<number | null>(INITIAL_SERVINGS, {
    validators: [
      Validators.required,
      Validators.min(this.minServings),
      Validators.max(this.maxServings),
      integerValidator,
    ],
  });
  readonly styleInput = new FormControl<MatchaStyle>(INITIAL_STYLE, { nonNullable: true });

  private readonly servings = validatedControl(this.servingsInput, {
    requiredMessage: 'Add how many servings you want to make.',
    minMessage: `Make at least ${this.minServings} serving.`,
    maxMessage: `This calculator supports up to ${this.maxServings} servings.`,
    invalidMessage: 'Enter a whole number of servings.',
  });

  readonly hasInteracted = this.servings.interacted;
  readonly shouldShowErrors = this.servings.showErrors;
  readonly validationMessage = this.servings.message;

  readonly calculation = signal<MatchaCalculation | null>(
    this.calculator.calculate(INITIAL_SERVINGS, INITIAL_STYLE)
  );

  readonly displayPowder = computed(() => formatDecimal(this.calculation()?.powderGrams));
  readonly displayWater = computed(() => formatDecimal(this.calculation()?.waterMl));

  readonly fillPercent = computed(() =>
    clamp(((this.calculation()?.servings ?? 1) / this.maxServings) * 85, 20, 85)
  );

  constructor() {
    this.styleInput.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.tryCalculate());
  }

  ngOnInit(): void {
    this.eventTracking.record('matcha', 'VIEW');
  }

  onSubmit(): void {
    this.servings.markInteracted();
    this.tryCalculate();
    this.eventTracking.record('matcha', 'CALCULATE');
  }

  setQuickServings(servings: number): void {
    this.servingsInput.setValue(servings);
    this.servings.markInteracted();
    this.tryCalculate();
  }

  private tryCalculate(): void {
    const servings = this.servingsInput.value;

    if (servings === null || this.servingsInput.invalid) {
      this.calculation.set(null);
      return;
    }

    this.calculation.set(this.calculator.calculate(servings, this.styleInput.value));
  }
}
