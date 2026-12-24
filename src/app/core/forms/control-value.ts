import { Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl } from '@angular/forms';

/**
 * Bridges a control's value into the signal graph.
 *
 * `FormControl.value`/`.errors`/`.invalid`/`.dirty` are plain properties, not
 * signals, so reading them inside a `computed()` registers no dependency — the
 * computed would evaluate once and cache forever. Depending on the signal this
 * returns makes those computeds recompute on user input. Only sound for
 * synchronous validators, where validity settles with the value.
 */
export function controlValue<T>(control: AbstractControl<T>): Signal<T> {
  return toSignal(control.valueChanges, { initialValue: control.value });
}
