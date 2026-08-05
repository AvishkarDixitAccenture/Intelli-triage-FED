import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-loading-panel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './loading-panel.component.html',
  styleUrl: './loading-panel.component.scss',
  animations: [
    trigger('fadeInUp', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('600ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ]
})
export class LoadingPanelComponent implements OnInit, OnChanges, OnDestroy {
  @Input() complete = false;
  @Output() completed = new EventEmitter<void>();

  signalBars = [0, 1, 2, 3, 4];

  private completionTimer?: ReturnType<typeof setTimeout>;
  private hasEmitted = false;

  ngOnInit(): void {
    // Visual animation is CSS-driven; no interval setup needed.
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['complete'] && this.complete) {
      this.finishLoader();
    }
  }

  ngOnDestroy(): void {
    this.stopCompletionTimer();
  }

  private finishLoader(): void {
    if (this.hasEmitted || this.completionTimer) {
      return;
    }

    this.completionTimer = setTimeout(() => {
      if (!this.hasEmitted) {
        this.hasEmitted = true;
        this.completed.emit();
      }

      this.stopCompletionTimer();
    }, 360);
  }

  private stopCompletionTimer(): void {
    if (this.completionTimer) {
      clearTimeout(this.completionTimer);
      this.completionTimer = undefined;
    }
  }
}
