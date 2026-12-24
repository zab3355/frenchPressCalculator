import { AbstractControl, ValidationErrors } from '@angular/forms';

/** Empty values are left to `Validators.required`, per Angular's validator convention. */
export function integerValidator(control: AbstractControl): ValidationErrors | null {
  return control.value === null || Number.isInteger(control.value) ? null : { integer: true };
}
