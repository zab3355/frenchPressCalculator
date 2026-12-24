import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PulseOnChangeDirective } from './pulse-on-change.directive';

@Component({
  imports: [PulseOnChangeDirective],
  template: `<span [appPulseOnChange]="value()">{{ value() }}</span>`,
})
class TestHostComponent {
  readonly value = signal(1);
}

describe('PulseOnChangeDirective', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();
  });

  function setup() {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    return {
      fixture,
      host: fixture.componentInstance,
      el: (fixture.nativeElement as HTMLElement).querySelector('span') as HTMLElement,
    };
  }

  it('does not pulse on the initial render', () => {
    const { el } = setup();

    expect(el.classList.contains('pulse-on-change')).toBe(false);
  });

  it('adds pulse-on-change on a subsequent change', () => {
    const { fixture, host, el } = setup();

    host.value.set(2);
    fixture.detectChanges();

    expect(el.classList.contains('pulse-on-change')).toBe(true);
  });

  it('restarts the animation (removes then re-adds the class) on each change', () => {
    const { fixture, host, el } = setup();

    host.value.set(2);
    fixture.detectChanges();
    expect(el.classList.contains('pulse-on-change')).toBe(true);

    el.classList.remove('pulse-on-change');
    host.value.set(3);
    fixture.detectChanges();

    expect(el.classList.contains('pulse-on-change')).toBe(true);
  });
});
