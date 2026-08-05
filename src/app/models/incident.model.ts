export interface IncidentRequest {
  product: string;
  title?: string;
  description: string;
  logs?: string;
}

export interface AnalysisResponse {
  title: string;
  summary: string;
  severity: string;
  affectedComponents: string[];
  investigationChecklist: string[];
  assignedTeam: string;
  areaPath: string;
  iteration: string;
  repository: string;
  priority: string;
}

export interface BugCreateRequest {
  title: string;
  description: string;
  assignedTeam: string;
  areaPath: string;
  iteration: string;
  repository: string;
  priority: string;
}

export interface BugCreateResponse {
  bugId: string;
  assignedTeam: string;
  iteration: string;
  areaPath: string;
  repository: string;
  url: string;
}
