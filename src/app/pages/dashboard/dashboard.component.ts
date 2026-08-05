import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from '../../components/header/header.component';
import { IncidentFormComponent } from '../../components/incident-form/incident-form.component';
import { AnalysisResultComponent } from '../../components/analysis-result/analysis-result.component';
import { LoadingPanelComponent } from '../../components/loading-panel/loading-panel.component';
import { SuccessDialogComponent } from '../../components/success-dialog/success-dialog.component';
import { IncidentService } from '../../services/incident.service';
import { IncidentRequest, AnalysisResponse, BugCreateResponse } from '../../models/incident.model';
import { trigger, transition, style, animate } from '@angular/animations';

type AppState = 'form' | 'loading' | 'result' | 'creating-bug' | 'success';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    HeaderComponent,
    IncidentFormComponent,
    AnalysisResultComponent,
    LoadingPanelComponent,
    SuccessDialogComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('300ms ease-in', style({ opacity: 1 }))
      ]),
      transition(':leave', [
        animate('300ms ease-out', style({ opacity: 0 }))
      ])
    ])
  ]
})
export class DashboardComponent implements OnInit {
  currentState: AppState = 'form';
  analysis: AnalysisResponse | null = null;
  bugResponse: BugCreateResponse | null = null;
  isLoading = false;
  loadingComplete = false;
  pendingAnalysis: AnalysisResponse | null = null;
  private loadingStartedAt = 0;
  private completeLoadingTimeout?: ReturnType<typeof setTimeout>;
  private readonly minLoadingDurationMs = 1400;

  constructor(
    private incidentService: IncidentService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Initialize component
  }

  onAnalyzeIncident(request: IncidentRequest): void {
    this.clearCompletionTimer();
    this.currentState = 'loading';
    this.isLoading = true;
    this.loadingComplete = false;
    this.pendingAnalysis = null;
    this.loadingStartedAt = Date.now();
    this.cdr.markForCheck();

    this.incidentService.analyzeIncident(request).subscribe({
      next: (response) => {
        this.pendingAnalysis = response;
        this.scheduleLoadingCompletion();
      },
      error: (error) => {
        console.error('Error analyzing incident:', error);
        this.clearCompletionTimer();
        this.isLoading = false;
        this.loadingComplete = false;
        this.pendingAnalysis = null;
        this.currentState = 'form';
        this.cdr.markForCheck();
      }
    });
  }

  onLoadingAnimationDone(): void {
    if (this.currentState !== 'loading' || !this.pendingAnalysis) {
      return;
    }

    this.analysis = this.pendingAnalysis;
    this.pendingAnalysis = null;
    this.loadingComplete = false;
    this.isLoading = false;
    this.currentState = 'result';
    this.clearCompletionTimer();
    this.cdr.markForCheck();
  }

  onCreateBug(): void {
    if (!this.analysis) return;

    this.currentState = 'creating-bug';
    this.isLoading = true;
    this.cdr.markForCheck();

    const bugRequest = {
      title: this.analysis.title,
      description: this.analysis.summary,
      assignedTeam: this.analysis.assignedTeam,
      areaPath: this.analysis.areaPath,
      iteration: this.analysis.iteration,
      repository: this.analysis.repository,
      priority: this.analysis.priority
    };

    this.incidentService.createBug(bugRequest).subscribe({
      next: (response) => {
        this.bugResponse = response;
        this.isLoading = false;
        this.currentState = 'success';
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error creating bug:', error);
        this.isLoading = false;
        this.currentState = 'result';
        this.cdr.markForCheck();
      }
    });
  }

  onAnalyzeAnother(): void {
    this.resetState();
  }

  private resetState(): void {
    this.clearCompletionTimer();
    this.currentState = 'form';
    this.analysis = null;
    this.bugResponse = null;
    this.isLoading = false;
    this.loadingComplete = false;
    this.pendingAnalysis = null;
    this.cdr.markForCheck();
  }

  private scheduleLoadingCompletion(): void {
    this.clearCompletionTimer();

    const elapsed = Date.now() - this.loadingStartedAt;
    const remaining = Math.max(0, this.minLoadingDurationMs - elapsed);

    this.completeLoadingTimeout = setTimeout(() => {
      this.loadingComplete = true;
      this.cdr.markForCheck();
    }, remaining);
  }

  private clearCompletionTimer(): void {
    if (this.completeLoadingTimeout) {
      clearTimeout(this.completeLoadingTimeout);
      this.completeLoadingTimeout = undefined;
    }
  }
}
