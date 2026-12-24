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
import { AgeGateService } from '../../core/age-gate/age-gate.service';
import { CocktailScalingService } from '../../core/calculator/cocktail-scaling.service';
import {
  COCKTAIL_RECIPES,
  CocktailIngredient,
  CocktailRecipe,
} from '../../core/data/cocktails.data';
import { controlValue } from '../../core/forms/control-value';
import { validatedControl } from '../../core/forms/validated-control';
import { integerValidator } from '../../core/forms/validators';
import { EventTrackingService } from '../../core/services/event-tracking.service';
import { clamp } from '../../core/utils/clamp';
import { formatDecimal } from '../../core/utils/number-formatter';
import { AgeGateComponent } from '../../shared/age-gate/age-gate.component';
import { PulseOnChangeDirective } from '../../shared/pulse-on-change/pulse-on-change.directive';
import { ScrollRevealDirective } from '../../shared/scroll-reveal/scroll-reveal.directive';

const INITIAL_SERVINGS = 1;

@Component({
  selector: 'app-cocktails',
  imports: [ReactiveFormsModule, ScrollRevealDirective, AgeGateComponent, PulseOnChangeDirective],
  templateUrl: './cocktails.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CocktailsComponent implements OnInit {
  private readonly scalingService = inject(CocktailScalingService);
  private readonly eventTracking = inject(EventTrackingService);
  readonly ageGate = inject(AgeGateService);

  readonly recipes = COCKTAIL_RECIPES;
  readonly minServings = 1;
  readonly maxServings = 12;

  readonly recipeInput = new FormControl<string>(this.recipes[0].id, { nonNullable: true });
  readonly servingsInput = new FormControl<number | null>(INITIAL_SERVINGS, {
    validators: [
      Validators.required,
      Validators.min(this.minServings),
      Validators.max(this.maxServings),
      integerValidator,
    ],
  });

  private readonly recipeValue = controlValue(this.recipeInput);
  private readonly servings = validatedControl(this.servingsInput, {
    requiredMessage: 'Add how many servings you want to make.',
    minMessage: `Make at least ${this.minServings} serving.`,
    maxMessage: `This calculator supports up to ${this.maxServings} servings.`,
    invalidMessage: 'Enter a whole number of servings.',
  });

  readonly hasInteracted = this.servings.interacted;
  readonly shouldShowErrors = this.servings.showErrors;
  readonly validationMessage = this.servings.message;

  readonly scaledIngredients = signal<CocktailIngredient[] | null>(
    this.scalingService.scale(this.recipes[0], INITIAL_SERVINGS)
  );

  readonly selectedRecipe = computed<CocktailRecipe>(() => {
    const id = this.recipeValue();
    return this.recipes.find((recipe) => recipe.id === id) ?? this.recipes[0];
  });

  readonly fillPercent = computed(() => {
    const servings = this.scaledIngredients() ? (this.servings.value() ?? 1) : 1;
    return clamp((servings / this.maxServings) * 85, 30, 85);
  });

  constructor() {
    this.recipeInput.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.tryCalculate());
  }

  ngOnInit(): void {
    this.eventTracking.record('cocktails', 'VIEW');
  }

  onSubmit(): void {
    this.servings.markInteracted();
    this.tryCalculate();
    this.eventTracking.record('cocktails', 'CALCULATE');
  }

  setQuickServings(servings: number): void {
    this.servingsInput.setValue(servings);
    this.servings.markInteracted();
    this.tryCalculate();
  }

  formatAmount(amount: number): string {
    return formatDecimal(amount, 2);
  }

  private tryCalculate(): void {
    const servings = this.servingsInput.value;

    if (servings === null || this.servingsInput.invalid) {
      this.scaledIngredients.set(null);
      return;
    }

    this.scaledIngredients.set(this.scalingService.scale(this.selectedRecipe(), servings));
  }
}
