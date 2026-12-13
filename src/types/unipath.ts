export type VerificationLabel =
  | 'Officially Verified'
  | 'Third-Party Source'
  | 'Demonstration Data'
  | 'Needs Verification';

export type AdmissionStatus = 'Open' | 'Closed' | 'Upcoming' | 'Not Verified';

export type Sector = 'Public' | 'Private';

export type CampusEnvironment =
  | 'Urban'
  | 'Suburban'
  | 'Research-Intensive'
  | 'Liberal Arts';

export type DegreeLevel = 'Bachelor' | 'Master' | 'PhD' | 'Associate';

export type AcademicField =
  | 'Computer Science & IT'
  | 'Engineering & Technology'
  | 'Business & Economics'
  | 'Medicine & Health'
  | 'Social Sciences & Law'
  | 'Natural Sciences'
  | 'Architecture & Design';

export interface HistoricalMeritRecord {
  programName: string;
  year: number;
  closingMeritPercent: number | null;
  note: string;
}

export type FeeBillingModel =
  | 'Per Semester'
  | 'Per Credit Hour'
  | 'Fixed + Credit Hour'
  | 'Annual';

export interface University {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  country: string;
  city: string;
  provinceOrState: string;
  campusAddress: string;
  latitude: number;
  longitude: number;
  googleMapsUrl: string;
  googleMapsDirectionsUrl: string;
  sector: Sector;
  website: string;
  admissionsWebsite: string;
  contactEmail: string | null;
  contactPhone: string | null;
  description: string;
  campusImage: string | null;
  campusImageAlt: string | null;
  campusImageAttribution: string | null;
  faculties: string[];
  accreditationBodies: string[];
  accreditationStatus: 'Accredited' | 'Recognized' | 'Pending Review';
  establishedYear: number;
  totalEnrollment: number | null;
  studentFacultyRatio: string | null;
  acceptanceRatePercent: number | null;
  campusEnvironment: CampusEnvironment;
  admissionStatus: AdmissionStatus;
  applicationDeadline: string | null;
  feeBillingModel: FeeBillingModel;
  tuitionPerSemesterPKR: number | null;
  tuitionPerCreditHourPKR: number | null;
  admissionFeePKR: number | null;
  securityDepositPKR: number | null;
  feeScheduleNote: string;
  tuitionAnnualMinPKR: number | null;
  tuitionAnnualMaxPKR: number | null;
  tuitionCurrency: 'PKR' | 'USD' | 'GBP' | 'EUR' | 'MYR' | 'AED';
  tuitionOriginalMin: number | null;
  tuitionOriginalMax: number | null;
  minRequiredPercentage: number | null;
  entryTestRequired: string | null;
  historicalClosingMerit: HistoricalMeritRecord[];
  isSponsored: boolean;
  dataSourceUrl: string;
  lastVerifiedDate: string;
  dataYear: number;
  verificationStatus: VerificationLabel;
}

export interface Program {
  id: string;
  universityId: string;
  name: string;
  degreeLevel: DegreeLevel;
  field: AcademicField;
  durationYears: number;
  annualTuitionPKR: number | null;
  minPercentage: number | null;
  entryTestRequired: string | null;
  creditHours: number | null;
}

export type ScholarshipCategory =
  | 'Merit-Based'
  | 'Need-Based'
  | 'Fully Funded'
  | 'Government'
  | 'University-Specific'
  | 'International'
  | 'Tuition Waiver'
  | 'Financial Assistance';

export interface Scholarship {
  id: string;
  name: string;
  provider: string;
  country: string;
  degreeLevels: DegreeLevel[];
  category: ScholarshipCategory;
  linkedUniversityIds: string[];
  eligibleFields: AcademicField[];
  minPercentageRequired: number | null;
  maxFamilyIncomeMonthlyPKR: number | null;
  financialCoverageSummary: string;
  coversTuition: boolean;
  coversAccommodation: boolean;
  coversTravel: boolean;
  coversStipend: boolean;
  stipendAmountText: string | null;
  openingDate: string | null;
  deadline: string | null;
  officialLink: string;
  eligibilityNotes: string;
  sourceUrl: string;
  lastVerifiedDate: string;
  dataYear: number;
  verificationStatus: VerificationLabel;
}

export interface UniversityStat {
  universityId: string;
  graduationRatePercent: number | null;
  retentionRatePercent: number | null;
  employmentRate6MonthsPercent: number | null;
  avgTimeToDegreeYears: number | null;
  facultyCount: number | null;
  phdFacultyPercent: number | null;
  researchPublicationsAnnual: number | null;
  studentSatisfactionScore: number | null;
  cohortInfo: string | null;
  dataYear: number;
  dataCategory:
    | 'Institutional Official Data'
    | 'Third-Party Survey'
    | 'Demonstration Sample';
  sourceUrl: string;
  lastVerifiedDate: string;
  verificationStatus: VerificationLabel;
}

export interface StudentProfile {
  fullName: string;
  email: string;
  country: string;
  currentEducationLevel:
    | 'Matric / O-Levels'
    | 'Intermediate (FSc / ICS / ICom / FA)'
    | 'A-Levels'
    | 'Bachelor Undergraduate'
    | 'Graduate';
  previousQualification: string;
  obtainedMarks: number;
  totalMarks: number;
  academicPercentage: number;
  desiredDegree: string;
  preferredSubjects: AcademicField[];
  preferredCountries: string[];
  preferredCities: string[];
  annualBudgetPKR: number;
  sectorPreference: 'Any' | Sector;
  scholarshipRequired: boolean;
  careerInterests: string;
  preferredEnvironment: 'Any' | CampusEnvironment;
  shareProfileWithPartners: boolean;
}

export interface FitWeights {
  programMatch: number;
  academicEligibility: number;
  meritCompatibility: number;
  affordability: number;
  scholarshipSupport: number;
  locationPreference: number;
  accreditationOutcome: number;
}

export type FitTier =
  | 'Strong Matches'
  | 'Possible Matches'
  | 'Ambitious Options'
  | 'Currently Ineligible';

export type EligibilityStatus =
  | 'Eligible'
  | 'Borderline'
  | 'Ineligible'
  | 'Criteria Unverified';

export interface FitResult {
  university: University;
  matchingPrograms: Program[];
  primaryMatchProgram: Program | null;
  fitScore: number;
  tier: FitTier;
  eligibilityStatus: EligibilityStatus;
  meritComparison: string;
  affordabilityLabel: 'Within Budget' | 'Stretch Budget' | 'Above Budget' | 'Fee Unavailable';
  matchingScholarshipsCount: number;
  reasons: string[];
  missingDataNotes: string[];
  factorBreakdown: {
    programMatch: number;
    academicEligibility: number;
    meritCompatibility: number;
    affordability: number;
    scholarshipSupport: number;
    locationPreference: number;
    accreditationOutcome: number;
  };
}

export type ApplicationStatus =
  | 'Interested'
  | 'Preparing Documents'
  | 'Ready to Apply'
  | 'Applied'
  | 'Accepted'
  | 'Rejected';

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface ApplicationRecord {
  id: string;
  universityId: string;
  programName: string;
  status: ApplicationStatus;
  personalDeadline: string;
  notes: string;
  checklist: ChecklistItem[];
  updatedAt: string;
}

export interface CounsellorMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  referencedUniversityIds?: string[];
  referencedScholarshipIds?: string[];
  isErrorFallback?: boolean;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  verified: boolean;
  authMode: 'verified-email' | 'local-demo';
  createdAt: string;
}

export type AppPage =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'explorer'
  | 'university-details'
  | 'portals'
  | 'finder'
  | 'scholarships'
  | 'scholarship-details'
  | 'compare'
  | 'performance'
  | 'counsellor'
  | 'tracker'
  | 'saved'
  | 'profile'
  | 'settings';