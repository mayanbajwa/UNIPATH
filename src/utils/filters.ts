import {
  AdmissionStatus,
  AcademicField,
  Program,
  Scholarship,
  Sector,
  University,
} from '../types/unipath';

export interface DirectoryFilters {
  country: string;
  city: string;
  sector: 'All' | Sector;
  degreeProgram: string;
  field: 'All' | AcademicField;
  maxTuitionPKR: number | null;
  admissionStatus: 'All' | AdmissionStatus;
  scholarshipAvailableOnly: boolean;
  maxMinPercentage: number | null;
  accreditationStatus: 'All' | 'Accredited' | 'Recognized' | 'Pending Review';
}

export const DEFAULT_DIRECTORY_FILTERS: DirectoryFilters = {
  country: 'All',
  city: 'All',
  sector: 'All',
  degreeProgram: '',
  field: 'All',
  maxTuitionPKR: null,
  admissionStatus: 'All',
  scholarshipAvailableOnly: false,
  maxMinPercentage: null,
  accreditationStatus: 'All',
};

export function filterUniversities(
  universities: University[],
  programs: Program[],
  scholarships: Scholarship[],
  searchQuery: string,
  filters: DirectoryFilters
): University[] {
  const q = searchQuery.trim().toLowerCase();
  const progQuery = filters.degreeProgram.trim().toLowerCase();

  return universities.filter((uni) => {
    const uniPrograms = programs.filter((p) => p.universityId === uni.id);
    const hasScholarships = scholarships.some((s) => s.linkedUniversityIds.includes(uni.id));

    if (q.length > 0) {
      const textHit =
        uni.name.toLowerCase().includes(q) ||
        uni.shortName.toLowerCase().includes(q) ||
        uni.city.toLowerCase().includes(q) ||
        uni.country.toLowerCase().includes(q) ||
        uni.faculties.some((f) => f.toLowerCase().includes(q)) ||
        uniPrograms.some(
          (p) => p.name.toLowerCase().includes(q) || p.field.toLowerCase().includes(q)
        );
      if (!textHit) return false;
    }

    if (filters.country !== 'All' && uni.country !== filters.country) return false;
    if (filters.city !== 'All' && uni.city !== filters.city) return false;
    if (filters.sector !== 'All' && uni.sector !== filters.sector) return false;
    if (filters.admissionStatus !== 'All' && uni.admissionStatus !== filters.admissionStatus) {
      return false;
    }
    if (
      filters.accreditationStatus !== 'All' &&
      uni.accreditationStatus !== filters.accreditationStatus
    ) {
      return false;
    }
    if (filters.scholarshipAvailableOnly && !hasScholarships) return false;

    if (progQuery.length > 0) {
      const hasProg = uniPrograms.some((p) => p.name.toLowerCase().includes(progQuery));
      if (!hasProg) return false;
    }

    if (filters.field !== 'All') {
      const hasField = uniPrograms.some((p) => p.field === filters.field);
      if (!hasField) return false;
    }

    if (filters.maxTuitionPKR !== null) {
      if (uni.tuitionAnnualMinPKR === null || uni.tuitionAnnualMinPKR > filters.maxTuitionPKR) {
        return false;
      }
    }

    if (filters.maxMinPercentage !== null) {
      if (
        uni.minRequiredPercentage === null ||
        uni.minRequiredPercentage > filters.maxMinPercentage
      ) {
        return false;
      }
    }

    return true;
  });
}
