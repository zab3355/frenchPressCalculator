import { Injector, runInInjectionContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, Validators } from '@angular/forms';
import { validatedControl } from './validated-control';

describe('validatedControl', () => {
  function setup(initial: number | null) {
    const control = new FormControl<number | null>(initial, {
      validators: [Validators.required, Validators.min(5), Validators.max(10)],
    });

    const injector = TestBed.inject(Injector);
    const validated = runInInjectionContext(injector, () =>
      validatedControl(control, {
        requiredMessage: 'required',
        minMessage: 'too low',
        maxMessage: 'too high',
      })
    );

    return { control, validated };
  }

  it('stays quiet while the field is pristine and untouched', () => {
    const { validated } = setup(1);

    expect(validated.showErrors()).toBe(false);
    expect(validated.message()).toBe('');
  });

  it('reports once the user edits the field', () => {
    const { control, validated } = setup(7);

    control.markAsDirty();
    control.setValue(1);

    expect(validated.showErrors()).toBe(true);
    expect(validated.message()).toBe('too low');
  });

  it('reports on submit even if the field was never touched', () => {
    const { validated } = setup(null);

    validated.markInteracted();

    expect(validated.interacted()).toBe(true);
    expect(validated.showErrors()).toBe(true);
    expect(validated.message()).toBe('required');
  });

  it('recomputes as the value changes, rather than caching the first answer', () => {
    const { control, validated } = setup(null);
    validated.markInteracted();

    expect(validated.message()).toBe('required');

    control.setValue(1);
    expect(validated.message()).toBe('too low');

    control.setValue(99);
    expect(validated.message()).toBe('too high');

    control.setValue(7);
    expect(validated.showErrors()).toBe(false);
    expect(validated.message()).toBe('');
  });

  it('exposes the control value as a signal', () => {
    const { control, validated } = setup(7);

    expect(validated.value()).toBe(7);

    control.setValue(8);
    expect(validated.value()).toBe(8);
  });
});
