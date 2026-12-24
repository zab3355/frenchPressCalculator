import { Injectable } from '@angular/core';
import { requirePositiveInteger, SERVINGS_MESSAGE } from './guards';
import { CocktailIngredient, CocktailRecipe } from '../data/cocktails.data';

/** Pure — never mutates the source recipe. */
@Injectable({ providedIn: 'root' })
export class CocktailScalingService {
  scale(recipe: CocktailRecipe, servings: number): CocktailIngredient[] {
    const safeServings = requirePositiveInteger(servings, SERVINGS_MESSAGE);

    return recipe.ingredients.map((ingredient) => ({
      ...ingredient,
      amount: ingredient.amount * safeServings,
    }));
  }
}
