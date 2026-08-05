import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { trigger, transition, style, animate } from '@angular/animations';
import { AnalysisResponse } from '../../models/incident.model';

@Component({
  selector: 'app-analysis-result',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule
  ],
  templateUrl: './analysis-result.component.html',
  styleUrl: './analysis-result.component.scss',
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('600ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ]
})
export class AnalysisResultComponent {
  @Input() analysis: AnalysisResponse | null = null;
  @Input() isLoading = false;
  @Output() createBug = new EventEmitter<void>();

  get severityClass(): string {
    if (!this.analysis) return '';
    const severity = this.analysis.severity.toLowerCase();
    return `severity-${severity}`;
  }

  onCreateBug(): void {
    this.createBug.emit();
  }
}
