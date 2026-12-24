import { Directive, effect, ElementRef, inject, input, Renderer2 } from '@angular/core';

/**
 * Briefly pulses the host element whenever the bound value changes —
 * used on metric displays so a recalculated result draws the eye
 * without relying on layout-shifting content. Skips the very first
 * change (initial render shouldn't animate). CSS handles the actual
 * `prefers-reduced-motion` collapse via the global animation-duration
 * override in styles.scss.
 */
@Directive({
  selector: '[appPulseOnChange]',
})
export class PulseOnChangeDirective {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);

  readonly value = input<unknown>(undefined, { alias: 'appPulseOnChange' });

  constructor() {
    let hasRenderedOnce = false;

    effect(() => {
      this.value();

      if (!hasRenderedOnce) {
        hasRenderedOnce = true;
        return;
      }

      const el = this.elementRef.nativeElement;
      this.renderer.removeClass(el, 'pulse-on-change');
      // Force a reflow so re-adding the class restarts the animation.
      void el.offsetWidth;
      this.renderer.addClass(el, 'pulse-on-change');
    });
  }
}
