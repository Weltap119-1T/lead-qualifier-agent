export interface LeadSubmission {
  name: string;
  email: string;
  company?: string;
  role?: string;
  message: string;
  budget?: string;
  timeline?: string;
  source?: string;
}

export interface ScoringResult {
  score: number; // 1-10
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  reasoning: string[];
  flags: string[];
}

export interface EnrichmentResult {
  summary: string;
  estimatedCompanySize: string;
  likelyIndustry: string;
  decisionMakerSignals: string[];
  recommendedApproach: string;
  followUpUrgency: string;
}

export interface QualifiedLead {
  id?: string;
  submission: LeadSubmission;
  scoring: ScoringResult;
  enrichment: EnrichmentResult;
  processedAt: string;
}
