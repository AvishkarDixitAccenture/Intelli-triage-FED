import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { trigger, transition, style, animate } from '@angular/animations';
import { AnalysisResponse, BugCreateResponse } from '../../models/incident.model';

@Component({
  selector: 'app-success-dialog',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatListModule],
  templateUrl: './success-dialog.component.html',
  styleUrl: './success-dialog.component.scss',
  animations: [
    trigger('popIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.8)' }),
        animate('600ms cubic-bezier(0.34, 1.56, 0.64, 1)', style({ opacity: 1, transform: 'scale(1)' }))
      ])
    ])
  ]
})
export class SuccessDialogComponent {
  @Input() analysis: AnalysisResponse | null = null;
  @Input() bugResponse: BugCreateResponse | null = null;
  @Output() analyzeAnother = new EventEmitter<void>();

  onAnalyzeAnother(): void {
    this.analyzeAnother.emit();
  }

  onDownloadCsv(): void {
    if (!this.analysis) {
      return;
    }

    const rows = this.buildCsvRows(this.analysis);
    const csvContent = rows
      .map((row) => row.map((value) => this.escapeCsv(value)).join(','))
      .join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = this.buildCsvFileName(this.analysis.title);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  private buildCsvRows(analysis: AnalysisResponse): string[][] {
    const rows: string[][] = [
      ['Section', 'Field', 'Value'],
      ['Incident', 'Title', analysis.title],
      ['Incident', 'Summary', analysis.summary],
      ['Incident', 'Severity', analysis.severity],
      ['Incident', 'Priority', analysis.priority],
      ['Routing', 'Assigned Team', analysis.assignedTeam],
      ['Routing', 'Area Path', analysis.areaPath],
      ['Routing', 'Iteration', analysis.iteration]
    ];

    if (analysis.affectedComponents.length > 0) {
      analysis.affectedComponents.forEach((component, index) => {
        rows.push(['Affected Components', `Component ${index + 1}`, component]);
      });
    } else {
      rows.push(['Affected Components', 'Component 1', 'N/A']);
    }

    if (analysis.investigationChecklist.length > 0) {
      analysis.investigationChecklist.forEach((item, index) => {
        rows.push(['Investigation Checklist', `Item ${index + 1}`, item]);
      });
    } else {
      rows.push(['Investigation Checklist', 'Item 1', 'N/A']);
    }

    rows.push(['Metadata', 'Generated At (UTC)', new Date().toISOString()]);

    return rows;
  }

  private buildCsvFileName(title: string): string {
    const safeTitle = (title || 'incident')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 50);

    const now = new Date();
    const stamp = `${now.getFullYear()}${this.twoDigits(now.getMonth() + 1)}${this.twoDigits(now.getDate())}-${this.twoDigits(now.getHours())}${this.twoDigits(now.getMinutes())}`;

    return `bug-analysis-${safeTitle || 'incident'}-${stamp}.csv`;
  }

  private twoDigits(value: number): string {
    return value.toString().padStart(2, '0');
  }

  private escapeCsv(value: string): string {
    const normalizedValue = (value ?? '').replace(/"/g, '""');
    return `"${normalizedValue}"`;
  }
}
