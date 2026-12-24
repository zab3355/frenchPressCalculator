import { computed, inject, Signal, signal } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import {
  ValidationMessageService,
  ValidationRangeMessages,
} from '../services/validation-message.service';
import { controlValue } from './control-value';

/**
 * A control's value plus the "should I complain yet?" state every calculator
 * form needs: errors stay hidden until the user has either edited the field or
 * tried to submit.
 */
export interface ValidatedControl<T> {
  /** The control's value, bridged into the signal graph — see {@link controlValue}. */
  readonly value: Signal<T>;
  readonly interacted: Signal<boolean>;
  readonly showErrors: Signal<boolean>;
  readonly message: Signal<string>;
  /** Call when the user submits, so a still-pristine invalid field starts reporting. */
  markInteracted(): void;
}

/** Must be called from an injection context (a field initializer or constructor). */
export function validatedControl<T>(
  control: AbstractControl<T>,
  messages: ValidationRangeMessages
): ValidatedControl<T> {
  const validationMessages = inject(ValidationMessageService);

  const value = controlValue(control);
  const interacted = signal(false);

  const showErrors = computed(() => {
    value();
    return control.invalid && (control.dirty || interacted());
  });

  const message = computed(() => {
    // Depends on the value directly, not only on showErrors(): swapping one
    // error for another (required -> min) leaves showErrors() at true, and a
    // computed whose only dependency is unchanged would serve a stale message.
    value();

    return showErrors() ? validationMessages.getValidationMessage(control.errors, messages) : '';
  });

  return {
    value,
    interacted,
    showErrors,
    message,
    markInteracted: () => interacted.set(true),
  };
}
