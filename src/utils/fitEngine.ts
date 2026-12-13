import {
  EligibilityStatus,
  FitResult,
  FitTier,
  FitWeights,
  Program,
  Scholarship,
  StudentProfile,
  University,
  UniversityStat,
} from '../types/unipath';

export const DEFAULT_FIT_WEIGHTS: FitWeights = {
  programMatch: 24,
  academicEligibility: 18,
  meritCompatibility: 16,
  affordability: 16,
  scholarshipSupport: 10,
  locationPreference: 10,
  accreditationOutcome: 6,
};

export function calculateAcademicPercentage(
  obtainedMarks: number,
  totalMarks: number
): number | null {
  if (!Number.isFinite(obtainedMarks) || !Number.isFinite(totalMarks) || totalMarks <= 0 || obtainedMarks < 0) {
    return null;
  }
  if (obtainedMarks > totalMarks) {
    return null;
  }
  return Math.round((obtainedMarks / totalMarks) * 10000) / 100;
}

export function evaluateUniversityFit(
  university: University,
  programs: Program[],
  scholarships: Scholarship[],
  statsMap: Record<string, UniversityStat | undefined>,
  profile: StudentProfile,
  weights: FitWeights = DEFAULT_FIT_WEIGHTS
): FitResult {
  const uniPrograms = programs.filter((p) => p.universityId === university.id);
  const desiredLower = profile.desiredDegree.trim().toLowerCase();

  // 1. Program match
  const matchingPrograms = uniPrograms.filter((p) => {
    const nameMatch =
      desiredLower.length > 0 &&
      (p.name.toLowerCase().includes(desiredLower) ||
        desiredLower.split(/\s+/).some((tok) => tok.length > 2 && p.name.toLowerCase().includes(tok)));
    const subjectMatch =
      profile.preferredSubjects.length > 0 &&
      profile.preferredSubjects.includes(p.field);
    return nameMatch || subjectMatch;
  });

  const exactNameMatch = desiredLower.length > 0
    ? uniPrograms.find((p) => p.name.toLowerCase().includes(desiredLower))
    : undefined;
  const primaryMatchProgram = exactNameMatch ?? matchingPrograms[0] ?? uniPrograms[0] ?? null;

  let programScore = 25;
  if (exactNameMatch) {
    programScore = 100;
  } else if (matchingPrograms.length > 0) {
    programScore = 82;
  } else if (uniPrograms.length === 0) {
    programScore = 30;
  }

  // 2. Academic eligibility (strict rule: never mark Eligible unless criteria are available AND satisfied)
  const requiredMin =
    primaryMatchProgram?.minPercentage ?? university.minRequiredPercentage;
  let eligibilityStatus: EligibilityStatus = 'Criteria Unverified';
  let eligibilityScore = 40;
  const missingDataNotes: string[] = [];

  if (requiredMin === null || requiredMin === undefined) {
    eligibilityStatus = 'Criteria Unverified';
    eligibilityScore = 40;
    missingDataNotes.push('Minimum percentage requirement: Not Disclosed.');
  } else if (profile.academicPercentage >= requiredMin) {
    eligibilityStatus = 'Eligible';
    const margin = profile.academicPercentage - requiredMin;
    eligibilityScore = Math.min(100, 78 + margin * 1.1);
  } else if (profile.academicPercentage >= requiredMin - 3) {
    eligibilityStatus = 'Borderline';
    eligibilityScore = 45;
  } else {
    eligibilityStatus = 'Ineligible';
    eligibilityScore = 0;
  }

  // 3. Historical merit compatibility
  let meritScore = 60;
  let meritComparison = 'Historical closing merit cutoff: Not Disclosed for this program.';
  const matchingMerit = university.historicalClosingMerit.find((m) =>
    primaryMatchProgram
      ? m.programName.toLowerCase().includes(primaryMatchProgram.name.toLowerCase().slice(0, 12)) ||
        primaryMatchProgram.name.toLowerCase().includes(m.programName.toLowerCase().slice(0, 12))
      : false
  ) ?? university.historicalClosingMerit[0];

  if (matchingMerit && matchingMerit.closingMeritPercent !== null) {
    const diff = profile.academicPercentage - matchingMerit.closingMeritPercent;
    if (diff >= 3) {
      meritScore = 95;
      meritComparison = `${profile.academicPercentage.toFixed(1)}% is +${diff.toFixed(1)}% above ${matchingMerit.year} closing merit (${matchingMerit.closingMeritPercent}%). Entry test weightage also applies.`;
    } else if (diff >= -2) {
      meritScore = 72;
      meritComparison = `${profile.academicPercentage.toFixed(1)}% is close to ${matchingMerit.year} closing merit (${matchingMerit.closingMeritPercent}%). Strong entry test performance is important.`;
    } else if (diff >= -7) {
      meritScore = 44;
      meritComparison = `${profile.academicPercentage.toFixed(1)}% is ${Math.abs(diff).toFixed(1)}% below ${matchingMerit.year} closing merit (${matchingMerit.closingMeritPercent}%).`;
    } else {
      meritScore = 22;
      meritComparison = `${profile.academicPercentage.toFixed(1)}% is ${Math.abs(diff).toFixed(1)}% below ${matchingMerit.year} closing merit (${matchingMerit.closingMeritPercent}%).`;
    }
  } else {
    meritScore =
      eligibilityStatus === 'Eligible' && requiredMin !== null
        ? Math.min(82, 66 + Math.max(0, profile.academicPercentage - requiredMin) * 0.6)
        : 55;
    missingDataNotes.push('Historical closing merit percentage: Not Disclosed (holistic or rank-based evaluation).');
  }

  // 4. Affordability
  const annualFee =
    primaryMatchProgram?.annualTuitionPKR ?? university.tuitionAnnualMinPKR;
  let affordabilityScore = 50;
  let affordabilityLabel: FitResult['affordabilityLabel'] = 'Fee Unavailable';

  if (annualFee === null) {
    affordabilityLabel = 'Fee Unavailable';
    affordabilityScore = 50;
    missingDataNotes.push('Annual tuition fee: Not Disclosed.');
  } else if (profile.annualBudgetPKR <= 0) {
    affordabilityLabel = 'Above Budget';
    affordabilityScore = 30;
  } else if (annualFee <= profile.annualBudgetPKR) {
    affordabilityLabel = 'Within Budget';
    const ratio = annualFee / profile.annualBudgetPKR;
    affordabilityScore = Math.round(90 + (1 - Math.min(1, ratio)) * 10);
  } else if (annualFee <= profile.annualBudgetPKR * 1.25) {
    affordabilityLabel = 'Stretch Budget';
    affordabilityScore = 62;
  } else {
    affordabilityLabel = 'Above Budget';
    affordabilityScore = profile.scholarshipRequired ? 25 : 20;
  }

  // 5. Scholarship availability
  const linkedScholarships = scholarships.filter(
    (s) =>
      s.linkedUniversityIds.includes(university.id) &&
      (s.minPercentageRequired === null || profile.academicPercentage >= s.minPercentageRequired)
  );
  const scholarshipScore =
    linkedScholarships.length >= 2
      ? 100
      : linkedScholarships.length === 1
      ? 78
      : profile.scholarshipRequired
      ? 25
      : 55;

  // 6. Location & sector & environment preference
  let locationScore = 45;
  const cityMatch =
    profile.preferredCities.length === 0 ||
    profile.preferredCities.some((c) => university.city.toLowerCase().includes(c.toLowerCase()));
  const countryMatch =
    profile.preferredCountries.length === 0 ||
    profile.preferredCountries.some((c) => university.country.toLowerCase() === c.toLowerCase());
  const sectorMatch =
    profile.sectorPreference === 'Any' || university.sector === profile.sectorPreference;
  const envMatch =
    profile.preferredEnvironment === 'Any' ||
    university.campusEnvironment === profile.preferredEnvironment;

  if (cityMatch && countryMatch) {
    locationScore = 90;
  } else if (countryMatch) {
    locationScore = 65;
  } else {
    locationScore = 30;
  }
  if (!sectorMatch) locationScore = Math.max(20, locationScore - 20);
  if (envMatch && profile.preferredEnvironment !== 'Any') {
    locationScore = Math.min(100, locationScore + 10);
  }

  // 7. Accreditation & verified outcome info
  const stats = statsMap[university.id];
  let accreditationScore = university.accreditationStatus === 'Accredited' ? 75 : 45;
  if (stats?.graduationRatePercent !== null && stats?.graduationRatePercent !== undefined) {
    accreditationScore = Math.min(100, accreditationScore + 12);
  }
  if (stats?.employmentRate6MonthsPercent !== null && stats?.employmentRate6MonthsPercent !== undefined) {
    accreditationScore = Math.min(100, accreditationScore + 13);
  }

  // Normalize weights (IMPORTANT: sponsored flag is strictly ignored)
  const totalWeight =
    weights.programMatch +
    weights.academicEligibility +
    weights.meritCompatibility +
    weights.affordability +
    weights.scholarshipSupport +
    weights.locationPreference +
    weights.accreditationOutcome;

  const safeWeight = totalWeight > 0 ? totalWeight : 100;

  const weightedSum =
    programScore * weights.programMatch +
    eligibilityScore * weights.academicEligibility +
    meritScore * weights.meritCompatibility +
    affordabilityScore * weights.affordability +
    scholarshipScore * weights.scholarshipSupport +
    locationScore * weights.locationPreference +
    accreditationScore * weights.accreditationOutcome;

  let fitScore = Math.round(weightedSum / safeWeight);
  if (eligibilityStatus === 'Ineligible') {
    fitScore = Math.min(fitScore, 42);
  }

  // Determine Tier
  let tier: FitTier;
  if (eligibilityStatus === 'Ineligible') {
    tier = 'Currently Ineligible';
  } else if (
    eligibilityStatus === 'Eligible' &&
    fitScore >= 76 &&
    meritScore >= 65 &&
    (affordabilityLabel === 'Within Budget' ||
      (affordabilityLabel === 'Stretch Budget' && linkedScholarships.length > 0))
  ) {
    tier = 'Strong Matches';
  } else if (eligibilityStatus === 'Eligible' && fitScore >= 58) {
    tier = 'Possible Matches';
  } else {
    tier = 'Ambitious Options';
  }

  const reasons: string[] = [];
  if (exactNameMatch) {
    reasons.push(`Offers ${exactNameMatch.name} (${exactNameMatch.field}).`);
  } else if (matchingPrograms.length > 0) {
    reasons.push(`Offers ${matchingPrograms.length} related program(s) in your subject areas.`);
  } else {
    reasons.push('Does not list an exact match for your desired degree title; check faculty catalog.');
  }

  if (eligibilityStatus === 'Eligible') {
    reasons.push(`Academic marks (${profile.academicPercentage.toFixed(1)}%) meet the minimum ${requiredMin}% eligibility baseline.`);
  } else if (eligibilityStatus === 'Borderline') {
    reasons.push(`Academic marks (${profile.academicPercentage.toFixed(1)}%) are slightly below the ${requiredMin}% baseline.`);
  } else if (eligibilityStatus === 'Ineligible') {
    reasons.push(`Does not currently meet the minimum ${requiredMin}% academic requirement.`);
  } else {
    reasons.push('Minimum admission criteria: Not Disclosed.');
  }

  if (annualFee !== null) {
    reasons.push(
      affordabilityLabel === 'Within Budget'
        ? `Estimated tuition (PKR ${annualFee.toLocaleString()}/yr) fits your PKR ${profile.annualBudgetPKR.toLocaleString()} budget.`
        : `Estimated tuition (PKR ${annualFee.toLocaleString()}/yr) is ${affordabilityLabel.toLowerCase()} compared to PKR ${profile.annualBudgetPKR.toLocaleString()}.`
    );
  }

  if (linkedScholarships.length > 0) {
    reasons.push(`${linkedScholarships.length} linked scholarship/aid option(s) match your marks.`);
  }

  return {
    university,
    matchingPrograms,
    primaryMatchProgram,
    fitScore,
    tier,
    eligibilityStatus,
    meritComparison,
    affordabilityLabel,
    matchingScholarshipsCount: linkedScholarships.length,
    reasons,
    missingDataNotes,
    factorBreakdown: {
      programMatch: Math.round(programScore),
      academicEligibility: Math.round(eligibilityScore),
      meritCompatibility: Math.round(meritScore),
      affordability: Math.round(affordabilityScore),
      scholarshipSupport: Math.round(scholarshipScore),
      locationPreference: Math.round(locationScore),
      accreditationOutcome: Math.round(accreditationScore),
    },
  };
}
