import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, delay, map } from 'rxjs';
import { IncidentRequest, AnalysisResponse, BugCreateRequest, BugCreateResponse } from '../models/incident.model';

@Injectable({
  providedIn: 'root'
})
export class IncidentService {
  private readonly analyzeUrl = 'https://intellitriage-webapp-api-hudgbxanekeye7h4.eastus2-01.azurewebsites.net/api/Triage/Analyze';

  constructor(private http: HttpClient) {}

  analyzeIncident(request: IncidentRequest): Observable<AnalysisResponse> {
    const payload = {
      product: request.product,
      incidentDescription: request.description,
      logs: request.logs ?? ''
    };

    return this.http.post<any>(this.analyzeUrl, payload).pipe(
      map((response) => {
        const analysis = response?.analysis;
        const routing = response?.routing;

        return {
          title: analysis?.title ?? '',
          summary: analysis?.summary ?? '',
          severity: analysis?.severity ?? 'Low',
          affectedComponents: analysis?.affectedComponents ?? [],
          investigationChecklist: analysis?.investigationChecklist ?? [],
          assignedTeam: routing?.team ?? '',
          areaPath: routing?.areaPath ?? '',
          iteration: routing?.iterationPath ?? '',
          repository: routing?.repository ?? '',
          priority: this.mapPriorityFromSeverity(analysis?.severity)
        };
      })
    );
  }

  private mapPriorityFromSeverity(severity?: string): string {
    const value = (severity ?? '').toLowerCase();

    if (value === 'critical') return 'P1';
    if (value === 'high') return 'P1';
    if (value === 'medium') return 'P2';
    return 'P3';
  }

  createBug(request: BugCreateRequest): Observable<BugCreateResponse> {
    // Simulate Azure DevOps bug creation with 2 second delay
    const response: BugCreateResponse = {
      bugId: 'BUG-' + Math.floor(Math.random() * 10000),
      assignedTeam: request.assignedTeam,
      iteration: request.iteration,
      areaPath: request.areaPath,
      repository: request.repository,
      url: 'https://dev.azure.com/organization/project/_workitems/edit/12345'
    };
    return of(response).pipe(
      delay(2000)
    );
  }
}
