import test from 'node:test';
import assert from 'node:assert/strict';
import { UNIVERSITIES } from '../data/universities';
import { PROGRAMS } from '../data/programs';
import { SCHOLARSHIPS } from '../data/scholarships';
import { UNIVERSITY_STATS } from '../data/statistics';
import { StudentProfile, UniversityStat } from '../types/unipath';
import {
  calculateAcademicPercentage,
  DEFAULT_FIT_WEIGHTS,
  evaluateUniversityFit,
} from './fitEngine';
import { matchScholarshipToProfile } from './scholarshipMatcher';
import { DEFAULT_DIRECTORY_FILTERS, filterUniversities } from './filters';

const statsMap: Record<string, UniversityStat | undefined> = Object.fromEntries(
  UNIVERSITY_STATS.map((s) => [s.universityId, s])
);

const sampleStrongProfile: StudentProfile = {
  fullName: 'Ayesha Khan',
  email: 'ayesha@example.edu.pk',
  country: 'Pakistan',
  currentEducationLevel: 'Intermediate (FSc / ICS / ICom / FA)',
  previousQualification: 'FSc Pre-Engineering',
  obtainedMarks: 968,
  totalMarks: 1100,
  academicPercentage: 88,
  desiredDegree: 'BS Computer Science',
  preferredSubjects: ['Computer Science & IT'],
  preferredCountries: ['Pakistan'],
  preferredCities: ['Islamabad'],
  annualBudgetPKR: 450000,
  sectorPreference: 'Any',
  scholarshipRequired: false,
  careerInterests: 'Software engineering and applied AI',
  preferredEnvironment: 'Any',
  shareProfileWithPartners: false,
};

test('calculateAcademicPercentage computes valid percentage and rejects invalid bounds', () => {
  assert.equal(calculateAcademicPercentage(968, 1100), 88);
  assert.equal(calculateAcademicPercentage(825, 1100), 75);
  assert.equal(calculateAcademicPercentage(1200, 1100), null);
  assert.equal(calculateAcademicPercentage(100, 0), null);
});

test('evaluateUniversityFit classifies strong match for high-scoring Islamabad CS student', () => {
  const nust = UNIVERSITIES.find((u) => u.id === 'nust-islamabad')!;
  const res = evaluateUniversityFit(
    nust,
    PROGRAMS,
    SCHOLARSHIPS,
    statsMap,
    sampleStrongProfile,
    DEFAULT_FIT_WEIGHTS
  );
  assert.equal(res.eligibilityStatus, 'Eligible');
  assert.equal(res.tier, 'Strong Matches');
  assert.ok(res.fitScore >= 76, `Expected strong score >= 76, got ${res.fitScore}`);
});

test('evaluateUniversityFit marks student Currently Ineligible when below minimum percentage', () => {
  const lums = UNIVERSITIES.find((u) => u.id === 'lums-lahore')!;
  const lowProfile: StudentProfile = {
    ...sampleStrongProfile,
    obtainedMarks: 550,
    totalMarks: 1100,
    academicPercentage: 50,
  };
  const res = evaluateUniversityFit(
    lums,
    PROGRAMS,
    SCHOLARSHIPS,
    statsMap,
    lowProfile,
    DEFAULT_FIT_WEIGHTS
  );
  assert.equal(res.eligibilityStatus, 'Ineligible');
  assert.equal(res.tier, 'Currently Ineligible');
  assert.ok(res.fitScore <= 42);
});

test('evaluateUniversityFit never marks student Eligible when criteria are missing', () => {
  const nust = UNIVERSITIES.find((u) => u.id === 'nust-islamabad')!;
  const unverifiedUni = { ...nust, id: 'test-unverified', minRequiredPercentage: null };
  const res = evaluateUniversityFit(
    unverifiedUni,
    [],
    SCHOLARSHIPS,
    statsMap,
    sampleStrongProfile,
    DEFAULT_FIT_WEIGHTS
  );
  assert.equal(res.eligibilityStatus, 'Criteria Unverified');
  assert.notEqual(res.tier, 'Strong Matches');
});

test('sponsored placement never alters Fit Score or eligibility', () => {
  const bahria = UNIVERSITIES.find((u) => u.id === 'bahria-islamabad')!;
  const unsponsoredCopy = { ...bahria, isSponsored: false };
  const sponsoredRes = evaluateUniversityFit(
    bahria,
    PROGRAMS,
    SCHOLARSHIPS,
    statsMap,
    sampleStrongProfile,
    DEFAULT_FIT_WEIGHTS
  );
  const unsponsoredRes = evaluateUniversityFit(
    unsponsoredCopy,
    PROGRAMS,
    SCHOLARSHIPS,
    statsMap,
    sampleStrongProfile,
    DEFAULT_FIT_WEIGHTS
  );
  assert.equal(sponsoredRes.fitScore, unsponsoredRes.fitScore);
  assert.equal(sponsoredRes.tier, unsponsoredRes.tier);
});

test('matchScholarshipToProfile checks published percentage thresholds accurately', () => {
  const fastMerit = SCHOLARSHIPS.find((s) => s.id === 'fast-merit-waiver')!;
  const pass = matchScholarshipToProfile(fastMerit, sampleStrongProfile);
  assert.equal(pass.matchStatus, 'Potentially Eligible');

  const fail = matchScholarshipToProfile(fastMerit, {
    ...sampleStrongProfile,
    academicPercentage: 72,
  });
  assert.equal(fail.matchStatus, 'Criteria Not Met');
});

test('filterUniversities filters by country, city, field, and tuition ceiling', () => {
  const results = filterUniversities(UNIVERSITIES, PROGRAMS, SCHOLARSHIPS, 'Computer', {
    ...DEFAULT_DIRECTORY_FILTERS,
    country: 'Pakistan',
    city: 'Islamabad',
    maxTuitionPKR: 400000,
    field: 'Computer Science & IT',
  });
  assert.ok(results.length >= 3);
  assert.ok(results.every((u) => u.city === 'Islamabad' && (u.tuitionAnnualMinPKR ?? 0) <= 400000));
});
