import { Scholarship, StudentProfile } from '../types/unipath';

export interface ScholarshipMatchResult {
  scholarship: Scholarship;
  matchStatus: 'Potentially Eligible' | 'Check Additional Criteria' | 'Criteria Not Met';
  matchReasons: string[];
  cautions: string[];
}

export function matchScholarshipToProfile(
  scholarship: Scholarship,
  profile: StudentProfile
): ScholarshipMatchResult {
  const matchReasons: string[] = [];
  const cautions: string[] = [];

  // Check degree level alignment
  const wantsMaster =
    profile.currentEducationLevel === 'Bachelor Undergraduate' ||
    profile.currentEducationLevel === 'Graduate' ||
    profile.desiredDegree.toLowerCase().startsWith('ms') ||
    profile.desiredDegree.toLowerCase().startsWith('mba');

  const expectedLevel = wantsMaster ? 'Master' : 'Bachelor';
  const degreeMatches = scholarship.degreeLevels.includes(expectedLevel);
  if (!degreeMatches) {
    cautions.push(
      `Published for ${scholarship.degreeLevels.join(' / ')} applicants (your profile targets ${expectedLevel}).`
    );
  } else {
    matchReasons.push(`Supports ${expectedLevel} degree applicants.`);
  }

  // Check academic marks
  let marksMet = true;
  if (scholarship.minPercentageRequired !== null) {
    if (profile.academicPercentage >= scholarship.minPercentageRequired) {
      matchReasons.push(
        `Your ${profile.academicPercentage.toFixed(1)}% meets the ${scholarship.minPercentageRequired}% published threshold.`
      );
    } else {
      marksMet = false;
      cautions.push(
        `Requires at least ${scholarship.minPercentageRequired}% (your profile is ${profile.academicPercentage.toFixed(1)}%).`
      );
    }
  } else {
    cautions.push('Minimum percentage threshold is not specified; review official terms.');
  }

  // Check subject overlap
  const subjectMatch =
    profile.preferredSubjects.length === 0 ||
    profile.preferredSubjects.some((subj) => scholarship.eligibleFields.includes(subj));
  if (subjectMatch) {
    matchReasons.push('Covers one or more of your preferred academic fields.');
  } else {
    cautions.push('Your preferred subject field may not be covered under eligible fields.');
  }

  // Income / need notice
  if (scholarship.maxFamilyIncomeMonthlyPKR !== null) {
    cautions.push(
      `Need assessment applies (published reference threshold ~PKR ${scholarship.maxFamilyIncomeMonthlyPKR.toLocaleString()}/month).`
    );
  }

  let matchStatus: ScholarshipMatchResult['matchStatus'] = 'Check Additional Criteria';
  if (!marksMet || !degreeMatches) {
    matchStatus = 'Criteria Not Met';
  } else if (scholarship.minPercentageRequired !== null && subjectMatch) {
    matchStatus =
      scholarship.maxFamilyIncomeMonthlyPKR !== null
        ? 'Check Additional Criteria'
        : 'Potentially Eligible';
  }

  return {
    scholarship,
    matchStatus,
    matchReasons,
    cautions,
  };
}
