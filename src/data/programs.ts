import { Program } from '../types/unipath';

export const PROGRAMS: Program[] = [
  // NUST (2025-2026: 216,750/sem Eng/CS + 5,000 misc = 443,500/yr; NBS = 302,950/sem + 5,000 misc = 615,900/yr)
  { id: 'nust-cs', universityId: 'nust-islamabad', name: 'BS Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 443500, minPercentage: 60, entryTestRequired: 'NUST NET', creditHours: 134 },
  { id: 'nust-se', universityId: 'nust-islamabad', name: 'BS Software Engineering', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 443500, minPercentage: 60, entryTestRequired: 'NUST NET', creditHours: 136 },
  { id: 'nust-ee', universityId: 'nust-islamabad', name: 'BE Electrical Engineering', degreeLevel: 'Bachelor', field: 'Engineering & Technology', durationYears: 4, annualTuitionPKR: 443500, minPercentage: 60, entryTestRequired: 'NUST NET', creditHours: 138 },
  { id: 'nust-bba', universityId: 'nust-islamabad', name: 'BBA (Honours)', degreeLevel: 'Bachelor', field: 'Business & Economics', durationYears: 4, annualTuitionPKR: 615900, minPercentage: 60, entryTestRequired: 'NUST NET (Business)', creditHours: 132 },

  // LUMS (2025-2026: 45,800/cr + 56,100/sem reg; SBASSE adds 134,600/sem)
  { id: 'lums-cs', universityId: 'lums-lahore', name: 'BS Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 1755400, minPercentage: 70, entryTestRequired: 'LCAT / SAT + SBASSE', creditHours: 130 },
  { id: 'lums-acf', universityId: 'lums-lahore', name: 'BSc (Hons) Accounting & Finance', degreeLevel: 'Bachelor', field: 'Business & Economics', durationYears: 4, annualTuitionPKR: 1486200, minPercentage: 70, entryTestRequired: 'LCAT / SAT', creditHours: 130 },
  { id: 'lums-econ', universityId: 'lums-lahore', name: 'BSc (Hons) Economics', degreeLevel: 'Bachelor', field: 'Business & Economics', durationYears: 4, annualTuitionPKR: 1486200, minPercentage: 70, entryTestRequired: 'LCAT / SAT', creditHours: 130 },
  { id: 'lums-llb', universityId: 'lums-lahore', name: 'BA-LL.B (Honours)', degreeLevel: 'Bachelor', field: 'Social Sciences & Law', durationYears: 5, annualTuitionPKR: 1486200, minPercentage: 70, entryTestRequired: 'LCAT / SAT + LAT', creditHours: 165 },

  // FAST ISB (2025-2026: 12,000/cr + 2,500/sem activity)
  { id: 'fast-isb-cs', universityId: 'fast-nuces-islamabad', name: 'BS Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 413000, minPercentage: 60, entryTestRequired: 'FAST NU Test / NTS / SAT', creditHours: 133 },
  { id: 'fast-isb-ai', universityId: 'fast-nuces-islamabad', name: 'BS Artificial Intelligence', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 413000, minPercentage: 60, entryTestRequired: 'FAST NU Test / NTS / SAT', creditHours: 133 },
  { id: 'fast-isb-se', universityId: 'fast-nuces-islamabad', name: 'BS Software Engineering', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 413000, minPercentage: 60, entryTestRequired: 'FAST NU Test / NTS / SAT', creditHours: 133 },
  { id: 'fast-isb-fintech', universityId: 'fast-nuces-islamabad', name: 'BS FinTech', degreeLevel: 'Bachelor', field: 'Business & Economics', durationYears: 4, annualTuitionPKR: 389000, minPercentage: 50, entryTestRequired: 'FAST NU Test', creditHours: 130 },

  // FAST LHR
  { id: 'fast-lhr-cs', universityId: 'fast-nuces-lahore', name: 'BS Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 413000, minPercentage: 60, entryTestRequired: 'FAST NU Test / NTS / SAT', creditHours: 133 },
  { id: 'fast-lhr-ds', universityId: 'fast-nuces-lahore', name: 'BS Data Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 413000, minPercentage: 60, entryTestRequired: 'FAST NU Test', creditHours: 133 },
  { id: 'fast-lhr-ee', universityId: 'fast-nuces-lahore', name: 'BS Electrical Engineering', degreeLevel: 'Bachelor', field: 'Engineering & Technology', durationYears: 4, annualTuitionPKR: 437000, minPercentage: 60, entryTestRequired: 'FAST NU Test', creditHours: 136 },

  // GIKI (2025-2026: 470k/sem Eng/CS; 412.5k/sem Mgmt Sci)
  { id: 'giki-cs', universityId: 'giki-topi', name: 'BS Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 940000, minPercentage: 60, entryTestRequired: 'GIKI Entry Test', creditHours: 134 },
  { id: 'giki-me', universityId: 'giki-topi', name: 'BS Mechanical Engineering', degreeLevel: 'Bachelor', field: 'Engineering & Technology', durationYears: 4, annualTuitionPKR: 940000, minPercentage: 60, entryTestRequired: 'GIKI Entry Test', creditHours: 136 },
  { id: 'giki-mgs', universityId: 'giki-topi', name: 'BS Management Sciences', degreeLevel: 'Bachelor', field: 'Business & Economics', durationYears: 4, annualTuitionPKR: 825000, minPercentage: 60, entryTestRequired: 'GIKI Entry Test', creditHours: 130 },

  // COMSATS ISB (2025-2026: CS/SE 153.5k+7k=160.5k/sem; Eng 159.5k+7k; Arch 176.5k+7k; BBA 141.5k+7k)
  { id: 'cui-cs', universityId: 'comsats-islamabad', name: 'BS Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 321000, minPercentage: 50, entryTestRequired: 'NTS NAT', creditHours: 133 },
  { id: 'cui-se', universityId: 'comsats-islamabad', name: 'BS Software Engineering', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 321000, minPercentage: 50, entryTestRequired: 'NTS NAT', creditHours: 133 },
  { id: 'cui-arch', universityId: 'comsats-islamabad', name: 'B.Arch (Architecture)', degreeLevel: 'Bachelor', field: 'Architecture & Design', durationYears: 5, annualTuitionPKR: 367000, minPercentage: 50, entryTestRequired: 'NTS NAT + Drawing Test', creditHours: 170 },
  { id: 'cui-bba', universityId: 'comsats-islamabad', name: 'BBA', degreeLevel: 'Bachelor', field: 'Business & Economics', durationYears: 4, annualTuitionPKR: 297000, minPercentage: 50, entryTestRequired: 'NTS NAT', creditHours: 132 },

  // QAU
  { id: 'qau-cs', universityId: 'qau-islamabad', name: 'BS Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 122000, minPercentage: 50, entryTestRequired: 'QAU Merit Formula', creditHours: 130 },
  { id: 'qau-phys', universityId: 'qau-islamabad', name: 'BS Physics', degreeLevel: 'Bachelor', field: 'Natural Sciences', durationYears: 4, annualTuitionPKR: 96000, minPercentage: 50, entryTestRequired: 'QAU Merit Formula', creditHours: 130 },
  { id: 'qau-ir', universityId: 'qau-islamabad', name: 'BS International Relations', degreeLevel: 'Bachelor', field: 'Social Sciences & Law', durationYears: 4, annualTuitionPKR: 75000, minPercentage: 50, entryTestRequired: 'QAU Merit Formula', creditHours: 128 },

  // UET Lahore
  { id: 'uet-lhr-cs', universityId: 'uet-lahore', name: 'BS Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 175000, minPercentage: 60, entryTestRequired: 'UET ECAT', creditHours: 134 },
  { id: 'uet-lhr-me', universityId: 'uet-lahore', name: 'BSc Mechanical Engineering', degreeLevel: 'Bachelor', field: 'Engineering & Technology', durationYears: 4, annualTuitionPKR: 112580, minPercentage: 60, entryTestRequired: 'UET ECAT', creditHours: 136 },
  { id: 'uet-lhr-arch', universityId: 'uet-lahore', name: 'B.Arch (Architecture)', degreeLevel: 'Bachelor', field: 'Architecture & Design', durationYears: 5, annualTuitionPKR: 155000, minPercentage: 60, entryTestRequired: 'UET ECAT + Aptitude', creditHours: 168 },

  // PU Lahore
  { id: 'pu-cs', universityId: 'pu-lahore', name: 'BS Computer Science (FCIT)', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 136600, minPercentage: 60, entryTestRequired: 'PU Entry Test', creditHours: 133 },
  { id: 'pu-bcom', universityId: 'pu-lahore', name: 'BS Commerce / Accounting', degreeLevel: 'Bachelor', field: 'Business & Economics', durationYears: 4, annualTuitionPKR: 78000, minPercentage: 50, entryTestRequired: 'PU Entry Test', creditHours: 130 },
  { id: 'pu-llb', universityId: 'pu-lahore', name: 'LL.B (5-Year)', degreeLevel: 'Bachelor', field: 'Social Sciences & Law', durationYears: 5, annualTuitionPKR: 92000, minPercentage: 55, entryTestRequired: 'HEC LAT + PU Test', creditHours: 165 },

  // IBA Karachi
  { id: 'iba-bba', universityId: 'iba-karachi', name: 'BBA (Bachelor of Business Administration)', degreeLevel: 'Bachelor', field: 'Business & Economics', durationYears: 4, annualTuitionPKR: 927500, minPercentage: 65, entryTestRequired: 'IBA Aptitude Test', creditHours: 132 },
  { id: 'iba-cs', universityId: 'iba-karachi', name: 'BS Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 927500, minPercentage: 65, entryTestRequired: 'IBA Aptitude Test', creditHours: 134 },
  { id: 'iba-econ-math', universityId: 'iba-karachi', name: 'BS Economics & Mathematics', degreeLevel: 'Bachelor', field: 'Business & Economics', durationYears: 4, annualTuitionPKR: 896000, minPercentage: 65, entryTestRequired: 'IBA Aptitude Test', creditHours: 132 },

  // AKU
  { id: 'aku-mbbs', universityId: 'aku-karachi', name: 'MBBS (Bachelor of Medicine & Surgery)', degreeLevel: 'Bachelor', field: 'Medicine & Health', durationYears: 5, annualTuitionPKR: 2499000, minPercentage: 70, entryTestRequired: 'AKU Admission Test + MMI', creditHours: null },
  { id: 'aku-bsn', universityId: 'aku-karachi', name: 'BSc Nursing (BSN)', degreeLevel: 'Bachelor', field: 'Medicine & Health', durationYears: 4, annualTuitionPKR: 1704000, minPercentage: 60, entryTestRequired: 'AKU Admission Test', creditHours: 136 },

  // NED
  { id: 'ned-cs', universityId: 'ned-karachi', name: 'BS Computer Science & IT', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 133200, minPercentage: 60, entryTestRequired: 'NED Entry Test', creditHours: 133 },
  { id: 'ned-ce', universityId: 'ned-karachi', name: 'BE Civil Engineering', degreeLevel: 'Bachelor', field: 'Engineering & Technology', durationYears: 4, annualTuitionPKR: 123200, minPercentage: 60, entryTestRequired: 'NED Entry Test', creditHours: 136 },
  { id: 'ned-arch', universityId: 'ned-karachi', name: 'B.Arch (Architecture)', degreeLevel: 'Bachelor', field: 'Architecture & Design', durationYears: 5, annualTuitionPKR: 123200, minPercentage: 60, entryTestRequired: 'NED Test + Drawing', creditHours: 168 },

  // Habib
  { id: 'habib-cs', universityId: 'habib-karachi', name: 'BS Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 1944000, minPercentage: 65, entryTestRequired: 'Habib Test / SAT', creditHours: 130 },
  { id: 'habib-ee', universityId: 'habib-karachi', name: 'BS Electrical Engineering', degreeLevel: 'Bachelor', field: 'Engineering & Technology', durationYears: 4, annualTuitionPKR: 2054000, minPercentage: 65, entryTestRequired: 'Habib Test / SAT', creditHours: 136 },
  { id: 'habib-cnd', universityId: 'habib-karachi', name: 'BA (Hons) Communication & Design', degreeLevel: 'Bachelor', field: 'Architecture & Design', durationYears: 4, annualTuitionPKR: 1624000, minPercentage: 65, entryTestRequired: 'Habib Test + Portfolio', creditHours: 128 },

  // PIEAS
  { id: 'pieas-cis', universityId: 'pieas-islamabad', name: 'BS Computer & Information Sciences', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 206000, minPercentage: 60, entryTestRequired: 'PIEAS Written Test', creditHours: 136 },
  { id: 'pieas-ee', universityId: 'pieas-islamabad', name: 'BS Electrical Engineering', degreeLevel: 'Bachelor', field: 'Engineering & Technology', durationYears: 4, annualTuitionPKR: 206000, minPercentage: 60, entryTestRequired: 'PIEAS Written Test', creditHours: 138 },
  { id: 'pieas-ms-nucl', universityId: 'pieas-islamabad', name: 'MS Nuclear Engineering', degreeLevel: 'Master', field: 'Engineering & Technology', durationYears: 2, annualTuitionPKR: 222000, minPercentage: 60, entryTestRequired: 'PIEAS Fellowship Test', creditHours: 33 },

  // Air University
  { id: 'air-cyber', universityId: 'air-islamabad', name: 'BS Cyber Security', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 295000, minPercentage: 50, entryTestRequired: 'AU CBT / NTS', creditHours: 133 },
  { id: 'air-cs', universityId: 'air-islamabad', name: 'BS Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 295000, minPercentage: 50, entryTestRequired: 'AU CBT / NTS', creditHours: 133 },
  { id: 'air-aero', universityId: 'air-islamabad', name: 'BE Aerospace Engineering', degreeLevel: 'Bachelor', field: 'Engineering & Technology', durationYears: 4, annualTuitionPKR: 285000, minPercentage: 60, entryTestRequired: 'AU CBT / NET / ECAT', creditHours: 136 },

  // Bahria
  { id: 'bahria-cs', universityId: 'bahria-islamabad', name: 'BS Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 310000, minPercentage: 50, entryTestRequired: 'Bahria CBT', creditHours: 133 },
  { id: 'bahria-psych', universityId: 'bahria-islamabad', name: 'BS Psychology', degreeLevel: 'Bachelor', field: 'Social Sciences & Law', durationYears: 4, annualTuitionPKR: 278000, minPercentage: 50, entryTestRequired: 'Bahria CBT', creditHours: 130 },
  { id: 'bahria-bba', universityId: 'bahria-islamabad', name: 'BBA (Hons)', degreeLevel: 'Bachelor', field: 'Business & Economics', durationYears: 4, annualTuitionPKR: 325000, minPercentage: 50, entryTestRequired: 'Bahria CBT', creditHours: 132 },

  // ITU
  { id: 'itu-cs', universityId: 'itu-lahore', name: 'BS Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 380000, minPercentage: 60, entryTestRequired: 'ITU Test / USAT / SAT', creditHours: 134 },
  { id: 'itu-eds', universityId: 'itu-lahore', name: 'BS Economics with Data Science', degreeLevel: 'Bachelor', field: 'Business & Economics', durationYears: 4, annualTuitionPKR: 340000, minPercentage: 60, entryTestRequired: 'ITU Test', creditHours: 132 },

  // GCU
  { id: 'gcu-cs', universityId: 'gcu-lahore', name: 'BS Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 236300, minPercentage: 55, entryTestRequired: 'GCU Test + Interview', creditHours: 132 },
  { id: 'gcu-phys', universityId: 'gcu-lahore', name: 'BS Physics', degreeLevel: 'Bachelor', field: 'Natural Sciences', durationYears: 4, annualTuitionPKR: 113600, minPercentage: 55, entryTestRequired: 'GCU Test + Interview', creditHours: 130 },

  // UCP
  { id: 'ucp-cs', universityId: 'ucp-lahore', name: 'BS Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 532160, minPercentage: 50, entryTestRequired: 'UCP Test', creditHours: 133 },
  { id: 'ucp-bba', universityId: 'ucp-lahore', name: 'BBA (Hons)', degreeLevel: 'Bachelor', field: 'Business & Economics', durationYears: 4, annualTuitionPKR: 472960, minPercentage: 50, entryTestRequired: 'UCP Test', creditHours: 132 },

  // UMT
  { id: 'umt-se', universityId: 'umt-lahore', name: 'BS Software Engineering', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 572500, minPercentage: 50, entryTestRequired: 'UMT Entry Test', creditHours: 133 },
  { id: 'umt-arch', universityId: 'umt-lahore', name: 'B.Arch (Architecture)', degreeLevel: 'Bachelor', field: 'Architecture & Design', durationYears: 5, annualTuitionPKR: 547500, minPercentage: 50, entryTestRequired: 'UMT Drawing & Interview', creditHours: 168 },

  // KMU
  { id: 'kmu-mbbs', universityId: 'kmu-peshawar', name: 'MBBS', degreeLevel: 'Bachelor', field: 'Medicine & Health', durationYears: 5, annualTuitionPKR: 145000, minPercentage: 60, entryTestRequired: 'MDCAT', creditHours: null },
  { id: 'kmu-dpt', universityId: 'kmu-peshawar', name: 'Doctor of Physical Therapy (DPT)', degreeLevel: 'Bachelor', field: 'Medicine & Health', durationYears: 5, annualTuitionPKR: 130000, minPercentage: 60, entryTestRequired: 'KMU-CAT', creditHours: 175 },

  // UET Peshawar
  { id: 'uetp-ce', universityId: 'uet-peshawar', name: 'BSc Civil Engineering', degreeLevel: 'Bachelor', field: 'Engineering & Technology', durationYears: 4, annualTuitionPKR: 130000, minPercentage: 60, entryTestRequired: 'ETEA', creditHours: 136 },
  { id: 'uetp-cs', universityId: 'uet-peshawar', name: 'BS Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 150000, minPercentage: 60, entryTestRequired: 'ETEA / UET Test', creditHours: 133 },

  // UET Taxila
  { id: 'uett-se', universityId: 'uet-taxila', name: 'BSc Software Engineering', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 160000, minPercentage: 60, entryTestRequired: 'UET ECAT', creditHours: 136 },
  { id: 'uett-me', universityId: 'uet-taxila', name: 'BSc Mechanical Engineering', degreeLevel: 'Bachelor', field: 'Engineering & Technology', durationYears: 4, annualTuitionPKR: 140000, minPercentage: 60, entryTestRequired: 'UET ECAT', creditHours: 136 },

  // BZU
  { id: 'bzu-pharm', universityId: 'bzu-multan', name: 'Pharm-D (Doctor of Pharmacy)', degreeLevel: 'Bachelor', field: 'Medicine & Health', durationYears: 5, annualTuitionPKR: 120000, minPercentage: 60, entryTestRequired: 'BZU Merit', creditHours: 198 },
  { id: 'bzu-cs', universityId: 'bzu-multan', name: 'BS Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 120000, minPercentage: 50, entryTestRequired: 'BZU / USAT', creditHours: 132 },

  // UAF
  { id: 'uaf-ag', universityId: 'uaf-faisalabad', name: 'BSc (Hons) Agriculture', degreeLevel: 'Bachelor', field: 'Natural Sciences', durationYears: 4, annualTuitionPKR: 82000, minPercentage: 50, entryTestRequired: 'UAF Entry Test', creditHours: 136 },
  { id: 'uaf-cs', universityId: 'uaf-faisalabad', name: 'BS Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 116000, minPercentage: 50, entryTestRequired: 'UAF Entry Test', creditHours: 132 },

  // MUET
  { id: 'muet-se', universityId: 'muet-jamshoro', name: 'BE Software Engineering', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 120000, minPercentage: 60, entryTestRequired: 'MUET Pre-Admission Test', creditHours: 136 },
  { id: 'muet-petro', universityId: 'muet-jamshoro', name: 'BE Petroleum & Natural Gas Engineering', degreeLevel: 'Bachelor', field: 'Engineering & Technology', durationYears: 4, annualTuitionPKR: 120000, minPercentage: 60, entryTestRequired: 'MUET Pre-Admission Test', creditHours: 136 },

  // SZABIST
  { id: 'szabist-cs', universityId: 'szabist-karachi', name: 'BS Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 288000, minPercentage: 50, entryTestRequired: 'SZABIST Test', creditHours: 132 },
  { id: 'szabist-bba', universityId: 'szabist-karachi', name: 'BBA', degreeLevel: 'Bachelor', field: 'Business & Economics', durationYears: 4, annualTuitionPKR: 240000, minPercentage: 50, entryTestRequired: 'SZABIST Test', creditHours: 132 },

  // BUITEMS
  { id: 'buitems-cs', universityId: 'buitems-quetta', name: 'BS Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 92000, minPercentage: 50, entryTestRequired: 'NTS NAT / BUITEMS Test', creditHours: 132 },
  { id: 'buitems-ee', universityId: 'buitems-quetta', name: 'BS Electrical Engineering', degreeLevel: 'Bachelor', field: 'Engineering & Technology', durationYears: 4, annualTuitionPKR: 106000, minPercentage: 60, entryTestRequired: 'NTS NAT / BUITEMS Test', creditHours: 136 },

  // KIU
  { id: 'kiu-cs', universityId: 'kui-gilgit', name: 'BS Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 65000, minPercentage: 45, entryTestRequired: 'KIU Entry Test', creditHours: 132 },
  { id: 'kiu-env', universityId: 'kui-gilgit', name: 'BS Environmental Sciences', degreeLevel: 'Bachelor', field: 'Natural Sciences', durationYears: 4, annualTuitionPKR: 56000, minPercentage: 45, entryTestRequired: 'KIU Entry Test', creditHours: 130 },

  // International
  { id: 'tum-b-cs', universityId: 'tum-munich', name: 'BSc Informatics (Computer Science)', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 3, annualTuitionPKR: 1860000, minPercentage: 75, entryTestRequired: 'German/English Prof + VPD', creditHours: 180 },
  { id: 'tum-m-ds', universityId: 'tum-munich', name: 'MSc Data Engineering & Analytics', degreeLevel: 'Master', field: 'Computer Science & IT', durationYears: 2, annualTuitionPKR: 3700000, minPercentage: 75, entryTestRequired: 'GRE / Aptitude Assessment', creditHours: 120 },
  { id: 'man-b-cs', universityId: 'manchester-uk', name: 'BSc (Hons) Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 3, annualTuitionPKR: 12800000, minPercentage: 80, entryTestRequired: 'UCAS + IELTS 6.5', creditHours: null },
  { id: 'man-b-econ', universityId: 'manchester-uk', name: 'BA (Hons) Economics', degreeLevel: 'Bachelor', field: 'Business & Economics', durationYears: 3, annualTuitionPKR: 10200000, minPercentage: 80, entryTestRequired: 'UCAS + IELTS 6.5', creditHours: null },
  { id: 'utm-b-cs', universityId: 'utm-malaysia', name: 'Bachelor of Computer Science (Software Engineering)', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 1080000, minPercentage: 65, entryTestRequired: 'IELTS 5.5+', creditHours: 128 },
  { id: 'utm-b-me', universityId: 'utm-malaysia', name: 'Bachelor of Mechanical Engineering', degreeLevel: 'Bachelor', field: 'Engineering & Technology', durationYears: 4, annualTuitionPKR: 1280000, minPercentage: 65, entryTestRequired: 'IELTS 5.5+', creditHours: 135 },
  { id: 'metu-b-ceng', universityId: 'metu-ankara', name: 'BSc Computer Engineering', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 840000, minPercentage: 75, entryTestRequired: 'SAT / TR-YÖS', creditHours: 140 },
  { id: 'metu-b-ba', universityId: 'metu-ankara', name: 'BSc Business Administration', degreeLevel: 'Bachelor', field: 'Business & Economics', durationYears: 4, annualTuitionPKR: 560000, minPercentage: 75, entryTestRequired: 'SAT / TR-YÖS', creditHours: 132 },
  { id: 'ku-b-cs', universityId: 'ku-uae', name: 'BSc Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 6080000, minPercentage: 80, entryTestRequired: 'SAT Math + IELTS 6.0', creditHours: 129 },
  { id: 'ku-b-aero', universityId: 'ku-uae', name: 'BSc Aerospace Engineering', degreeLevel: 'Bachelor', field: 'Engineering & Technology', durationYears: 4, annualTuitionPKR: 6650000, minPercentage: 80, entryTestRequired: 'SAT Math + IELTS 6.0', creditHours: 135 },
  { id: 'asu-b-cs', universityId: 'asu-usa', name: 'BS Computer Science', degreeLevel: 'Bachelor', field: 'Computer Science & IT', durationYears: 4, annualTuitionPKR: 11200000, minPercentage: 70, entryTestRequired: 'IELTS 6.0 / TOEFL 61', creditHours: 120 },
  { id: 'asu-b-bus', universityId: 'asu-usa', name: 'BS Business Data Analytics', degreeLevel: 'Bachelor', field: 'Business & Economics', durationYears: 4, annualTuitionPKR: 10780000, minPercentage: 70, entryTestRequired: 'IELTS 6.0 / TOEFL 61', creditHours: 120 },
];
