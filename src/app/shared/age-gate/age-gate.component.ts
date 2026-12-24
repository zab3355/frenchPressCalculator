import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  output,
  viewChild,
} from '@angular/core';
import { AgeGateService } from '../../core/age-gate/age-gate.service';

/**
 * Modal age-verification gate. Renders a confirm/deny dialog while
 * unverified, or a persistent "access restricted" message once denied
 * (denial is a hard stop for the session — see AgeGateService). Manages
 * its own focus: the dialog receives focus on mount, and focus moves to
 * the denial message if the visitor declines.
 */
@Component({
  selector: 'app-age-gate',
  templateUrl: './age-gate.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AgeGateComponent implements AfterViewInit {
  readonly ageGate = inject(AgeGateService);

  readonly confirmed = output<void>();

  private readonly confirmButton = viewChild<ElementRef<HTMLElement>>('confirmButton');
  private readonly deniedMessage = viewChild<ElementRef<HTMLElement>>('deniedMessage');

  ngAfterViewInit(): void {
    this.focusCurrentState();
  }

  confirm(): void {
    this.ageGate.confirm();
    this.confirmed.emit();
  }

  deny(): void {
    this.ageGate.deny();
    // The denial message only exists after the status change re-renders the view.
    setTimeout(() => this.focusCurrentState());
  }

  onDialogKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.deny();
    }
  }

  private focusCurrentState(): void {
    switch (this.ageGate.status()) {
      case 'unverified':
        this.confirmButton()?.nativeElement.focus();
        break;
      case 'denied':
        this.deniedMessage()?.nativeElement.focus();
        break;
    }
  }
}
