export type PortalSyncMode = 'official-feed' | 'open-dataset' | 'curated-snapshot';

export type FitStatus = 'within-reach' | 'stretch' | 'check-criteria';

export interface PortalCapabilities {
  programs: boolean;
  tuition: boolean;
  scholarships: boolean;
  admissions: boolean;
  outcomes: boolean;
}

export interface PortalProgramRecord {
  id: string;
  title: string;
  degreeLevel: 'Bachelor' | 'Master' | 'PhD' | 'Diploma';
  field: string;
  institution: string;
  cityOrRegion: string;
  tuitionNote: string;
  estimatedAnnualCostUsd?: number;
  admissionNote: string;
  scholarshipNote?: string;
  outcomeNote?: string;
}

export interface CountryPortalEntry {
  id: string;
  country: string;
  countryCode: string;
  portalName: string;
  portalUrl: string;
  syncMode: PortalSyncMode;
  lastSynced: string;
  summary: string;
  capabilities: PortalCapabilities;
  records: PortalProgramRecord[];
}

export interface EvaluatedPortalRecord extends PortalProgramRecord {
  fitStatus: FitStatus;
  fitReason: string;
}