import { EvaluatedPortalRecord, FitStatus, PortalProgramRecord } from './types';

export interface StudentFitProfile {
  marksPercentage?: number;
  annualBudgetPkr?: number;
  targetDegree?: string;
  preferredCities?: string[];
}

// Approximate USD -> PKR fallback rate if annualBudgetPkr is supplied without a USD figure.
const FALLBACK_USD_TO_PKR = 278;

function normalizeDegreeLevel(
  targetDegree?: string
): 'Bachelor' | 'Master' | 'PhD' | 'Diploma' | null {
  if (!targetDegree) return null;
  const lower = targetDegree.toLowerCase();
  if (lower.includes('phd') || lower.includes('doctor')) return 'PhD';
  if (lower.includes('master') || lower.includes('ms') || lower.includes('msc') || lower.includes('mba')) {
    return 'Master';
  }
  if (lower.includes('diploma') || lower.includes('associate')) return 'Diploma';
  if (lower.includes('bs') || lower.includes('bachelor') || lower.includes('b.sc') || lower.includes('btech') || lower.includes('beng')) {
    return 'Bachelor';
  }
  return null;
}

export function evaluatePortalRecordFit(
  record: PortalProgramRecord,
  profile: StudentFitProfile
): EvaluatedPortalRecord {
  const reasons: string[] = [];
  let status: FitStatus = 'check-criteria';

  const preferredLevel = normalizeDegreeLevel(profile.targetDegree);
  if (preferredLevel) {
    if (record.degreeLevel === preferredLevel) {
      reasons.push(`Matches ${preferredLevel} level`);
      status = 'within-reach';
    } else {
      reasons.push(`Listed as ${record.degreeLevel} (profile targets ${preferredLevel})`);
      status = 'stretch';
    }
  }

  if (typeof profile.annualBudgetPkr === 'number' && profile.annualBudgetPkr > 0) {
    if (typeof record.estimatedAnnualCostUsd === 'number') {
      const estimatedPkr = record.estimatedAnnualCostUsd * FALLBACK_USD_TO_PKR;
      if (estimatedPkr <= profile.annualBudgetPkr) {
        reasons.push('Within annual budget estimate');
        if (status !== 'stretch') status = 'within-reach';
      } else {
        reasons.push('Likely above annual budget estimate');
        status = 'stretch';
      }
    } else {
      reasons.push('Verify tuition & living cost on official portal against budget');
    }
  }

  if (reasons.length === 0) {
    reasons.push('Review entry requirements, tuition, and scholarships on the official portal');
  }

  return {
    ...record,
    fitStatus: status,
    fitReason: reasons.join(' • '),
  };
}