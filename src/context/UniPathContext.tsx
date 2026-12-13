import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppPage,
  ApplicationRecord,
  ApplicationStatus,
  CounsellorMessage,
  FitWeights,
  StudentProfile,
  UserAccount,
} from '../types/unipath';
import { DEFAULT_FIT_WEIGHTS } from '../utils/fitEngine';
import { UNIVERSITIES } from '../data/universities';
import { SCHOLARSHIPS } from '../data/scholarships';

const STORAGE_KEY = 'unipath_state_v1';

const DEFAULT_PROFILE: StudentProfile = {
  fullName: 'Hamza Tariq',
  email: 'hamza.tariq@student.edu.pk',
  country: 'Pakistan',
  currentEducationLevel: 'Intermediate (FSc / ICS / ICom / FA)',
  previousQualification: 'FSc Pre-Engineering (BISE Rawalpindi)',
  obtainedMarks: 946,
  totalMarks: 1100,
  academicPercentage: 86,
  desiredDegree: 'BS Computer Science',
  preferredSubjects: ['Computer Science & IT', 'Engineering & Technology'],
  preferredCountries: ['Pakistan'],
  preferredCities: ['Islamabad', 'Lahore'],
  annualBudgetPKR: 450000,
  sectorPreference: 'Any',
  scholarshipRequired: true,
  careerInterests: 'Software Engineering, Artificial Intelligence, Cloud Systems',
  preferredEnvironment: 'Any',
  shareProfileWithPartners: false,
};

const DEFAULT_APPLICATIONS: ApplicationRecord[] = [
  {
    id: 'app-nust-1',
    universityId: 'nust-islamabad',
    programName: 'BS Computer Science',
    status: 'Preparing Documents',
    personalDeadline: '2027-02-15',
    notes: 'Register for NET Series-2 and upload verified HSSC-I marksheet.',
    checklist: [
      { id: 'c1', label: 'Matric / O-Level Certificate', done: true },
      { id: 'c2', label: 'HSSC Part-I Result Card', done: true },
      { id: 'c3', label: 'CNIC / B-Form Copy', done: true },
      { id: 'c4', label: 'Submit NUST NET Application & Fee Challan', done: false },
    ],
    updatedAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'app-comsats-1',
    universityId: 'comsats-islamabad',
    programName: 'BS Software Engineering',
    status: 'Ready to Apply',
    personalDeadline: '2027-01-12',
    notes: 'NTS NAT-IE test score ready; finalize online portal submission.',
    checklist: [
      { id: 'c5', label: 'NTS NAT Result Slip', done: true },
      { id: 'c6', label: 'Passport-size Photographs', done: true },
      { id: 'c7', label: 'Online Admission Form & Fee', done: false },
    ],
    updatedAt: '2026-12-03T12:30:00.000Z',
  },
];

const DEFAULT_COUNSELLOR_MESSAGES: CounsellorMessage[] = [
  {
    id: 'msg-welcome',
    role: 'assistant',
    text:
      'Welcome to UniPath AI Counsellor. I can help you evaluate universities against your marks and budget, compare degree tracks like BS Computer Science vs BS Software Engineering, or check scholarship criteria. Ask any question below.',
    timestamp: new Date().toISOString(),
  },
];

interface PersistedState {
  user: UserAccount | null;
  lastPage?: AppPage;
  profile: StudentProfile;
  fitWeights: FitWeights;
  savedUniversityIds: string[];
  savedScholarshipIds: string[];
  compareIds: string[];
  recentlyViewedIds: string[];
  applications: ApplicationRecord[];
  counsellorMessages: CounsellorMessage[];
}

const DEFAULT_PERSISTED: PersistedState = {
  user: null,
  lastPage: 'landing',
  profile: DEFAULT_PROFILE,
  fitWeights: DEFAULT_FIT_WEIGHTS,
  savedUniversityIds: ['nust-islamabad', 'fast-nuces-islamabad', 'comsats-islamabad'],
  savedScholarshipIds: ['hec-need-based', 'nust-need-financial-aid'],
  compareIds: ['nust-islamabad', 'fast-nuces-islamabad', 'comsats-islamabad'],
  recentlyViewedIds: ['nust-islamabad', 'lums-lahore', 'comsats-islamabad'],
  applications: DEFAULT_APPLICATIONS,
  counsellorMessages: DEFAULT_COUNSELLOR_MESSAGES,
};

function sanitizeUserFromStorage(rawUser: Partial<UserAccount> | null | undefined): UserAccount | null {
  if (!rawUser || rawUser.authMode !== 'local-demo') {
    return null;
  }
  return {
    id: rawUser.id || 'demo-student-1',
    name: rawUser.name || DEFAULT_PROFILE.fullName,
    email: rawUser.email || DEFAULT_PROFILE.email,
    verified: true,
    authMode: 'local-demo',
    createdAt: rawUser.createdAt || new Date().toISOString(),
  };
}

function hydrateWorkspaceSlice(raw: Partial<PersistedState> | null | undefined): Omit<PersistedState, 'user' | 'lastPage'> {
  return {
    profile: { ...DEFAULT_PROFILE, ...(raw?.profile ?? {}) },
    fitWeights: { ...DEFAULT_FIT_WEIGHTS, ...(raw?.fitWeights ?? {}) },
    savedUniversityIds: Array.isArray(raw?.savedUniversityIds)
      ? raw!.savedUniversityIds
      : DEFAULT_PERSISTED.savedUniversityIds,
    savedScholarshipIds: Array.isArray(raw?.savedScholarshipIds)
      ? raw!.savedScholarshipIds
      : DEFAULT_PERSISTED.savedScholarshipIds,
    compareIds: Array.isArray(raw?.compareIds)
      ? raw!.compareIds.slice(0, 4)
      : DEFAULT_PERSISTED.compareIds,
    recentlyViewedIds: Array.isArray(raw?.recentlyViewedIds)
      ? raw!.recentlyViewedIds
      : DEFAULT_PERSISTED.recentlyViewedIds,
    applications: Array.isArray(raw?.applications)
      ? raw!.applications
      : DEFAULT_PERSISTED.applications,
    counsellorMessages:
      Array.isArray(raw?.counsellorMessages) && raw!.counsellorMessages.length > 0
        ? raw!.counsellorMessages
        : DEFAULT_COUNSELLOR_MESSAGES,
  };
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const restoredUser = sanitizeUserFromStorage(parsed.user);
    return {
      user: restoredUser,
      lastPage: parsed.lastPage,
      ...hydrateWorkspaceSlice(parsed),
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

export interface PendingAuthState {
  email: string;
  name?: string;
  expiresAt: string | null;
  resendAvailableAt: number | null;
  notice?: string;
}

export class AuthApiError extends Error {
  code: string;
  status: number;
  cooldownSeconds?: number;
  remainingAttempts?: number;

  constructor(
    message: string,
    status: number,
    code: string,
    extras?: { cooldownSeconds?: number; remainingAttempts?: number }
  ) {
    super(message);
    this.name = 'AuthApiError';
    this.status = status;
    this.code = code;
    this.cooldownSeconds = extras?.cooldownSeconds;
    this.remainingAttempts = extras?.remainingAttempts;
  }
}

export interface ToastNotice {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface UniPathContextValue {
  page: AppPage;
  selectedUniversityId: string;
  selectedScholarshipId: string;
  initialExplorerQuery: string;
  user: UserAccount | null;
  pendingAuth: PendingAuthState | null;
  profile: StudentProfile;
  fitWeights: FitWeights;
  savedUniversityIds: string[];
  savedScholarshipIds: string[];
  compareIds: string[];
  recentlyViewedIds: string[];
  applications: ApplicationRecord[];
  counsellorMessages: CounsellorMessage[];
  toast: ToastNotice | null;
  navigate: (
    nextPage: AppPage,
    opts?: { universityId?: string; scholarshipId?: string; explorerQuery?: string }
  ) => void;
  showToast: (message: string, type?: ToastNotice['type']) => void;
  dismissToast: () => void;
  signInDemo: () => void;
  loginAccount: (email: string, password: string) => Promise<void>;
  registerAccount: (name: string, email: string, password: string) => Promise<void>;
  verifyAccountOtp: (email: string, code: string) => Promise<void>;
  resendAccountOtp: (email: string) => Promise<void>;
  cancelPendingVerification: () => void;
  logout: () => Promise<void>;
  updateProfile: (next: StudentProfile) => void;
  updateFitWeights: (next: FitWeights) => void;
  toggleSaveUniversity: (id: string) => void;
  toggleSaveScholarship: (id: string) => void;
  toggleCompareUniversity: (id: string) => void;
  clearCompare: () => void;
  recordRecentlyViewed: (id: string) => void;
  addApplication: (universityId: string, programName: string, personalDeadline: string) => void;
  updateApplicationStatus: (appId: string, status: ApplicationStatus) => void;
  updateApplicationNotes: (appId: string, notes: string) => void;
  updateApplicationDeadline: (appId: string, deadline: string) => void;
  toggleChecklistItem: (appId: string, itemId: string) => void;
  addChecklistItem: (appId: string, label: string) => void;
  removeApplication: (appId: string) => void;
  addCounsellorMessage: (msg: CounsellorMessage) => void;
  clearCounsellorMessages: () => void;
  resetDemoData: () => void;
}

const UniPathContext = createContext<UniPathContextValue | null>(null);

export function UniPathProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [pendingAuth, setPendingAuth] = useState<PendingAuthState | null>(null);
  const [page, setPage] = useState<AppPage>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return 'dashboard';
    if (state.user && state.user.verified && state.lastPage && state.lastPage !== 'auth') {
      return state.lastPage;
    }
    return 'landing';
  });
  const [selectedUniversityId, setSelectedUniversityId] = useState<string>(UNIVERSITIES[0].id);
  const [selectedScholarshipId, setSelectedScholarshipId] = useState<string>(SCHOLARSHIPS[0].id);
  const [initialExplorerQuery, setInitialExplorerQuery] = useState<string>('');
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const syncTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Persist local demo / guest state in localStorage (never store Bearer tokens or verified-email accounts on disk)
  useEffect(() => {
    try {
      const storageSafeState: PersistedState =
        state.user?.authMode === 'verified-email' || (state.user && !state.user.verified)
          ? { ...state, user: null }
          : state;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(storageSafeState));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  // Sync verified-email workspace changes to the backend
  useEffect(() => {
    if (!authToken || !state.user || state.user.authMode !== 'verified-email' || !state.user.verified) {
      return;
    }
    if (syncTimeoutRef.current) {
      clearTimeout(syncTimeoutRef.current);
    }
    const workspacePayload = {
      profile: state.profile,
      fitWeights: state.fitWeights,
      savedUniversityIds: state.savedUniversityIds,
      savedScholarshipIds: state.savedScholarshipIds,
      compareIds: state.compareIds,
      recentlyViewedIds: state.recentlyViewedIds,
      applications: state.applications,
      counsellorMessages: state.counsellorMessages,
    };
    syncTimeoutRef.current = setTimeout(() => {
      fetch('/api/user/state', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ state: workspacePayload }),
      }).catch(() => {
        // Ignore transient background sync error
      });
    }, 350);

    return () => {
      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current);
      }
    };
  }, [
    authToken,
    state.user,
    state.profile,
    state.fitWeights,
    state.savedUniversityIds,
    state.savedScholarshipIds,
    state.compareIds,
    state.recentlyViewedIds,
    state.applications,
    state.counsellorMessages,
  ]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string, type: ToastNotice['type'] = 'success') => {
    setToast({ id: `${Date.now()}`, type, message });
  };

  const dismissToast = () => setToast(null);

  const ensureVerifiedForMutation = (): boolean => {
    if (state.user && !state.user.verified) {
      showToast(
        'Please verify your email with the 6-digit code before saving preferences or accessing tools.',
        'error'
      );
      setPage('auth');
      return false;
    }
    return true;
  };

  const navigate: UniPathContextValue['navigate'] = (nextPage, opts) => {
    if (state.user && !state.user.verified && nextPage !== 'landing' && nextPage !== 'auth') {
      showToast('Account verification required. Enter your 6-digit email OTP to continue.', 'error');
      setPage('auth');
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    if (opts?.universityId) {
      setSelectedUniversityId(opts.universityId);
    }
    if (opts?.scholarshipId) {
      setSelectedScholarshipId(opts.scholarshipId);
    }
    if (opts?.explorerQuery !== undefined) {
      setInitialExplorerQuery(opts.explorerQuery);
    }
    setPage(nextPage);
    if (nextPage !== 'auth') {
      setState((prev) => ({ ...prev, lastPage: nextPage }));
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const signInDemo = () => {
    setAuthToken(null);
    setPendingAuth(null);
    const demoUser: UserAccount = {
      id: 'demo-student-1',
      name: state.profile.fullName || 'Hamza Tariq',
      email: state.profile.email || 'hamza.tariq@student.edu.pk',
      verified: true,
      authMode: 'local-demo',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, user: demoUser, lastPage: 'dashboard' }));
    showToast('Signed in with Offline Demo Mode workspace.');
    setPage('dashboard');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const registerAccount = async (name: string, email: string, password: string) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (data.code === 'RESEND_COOLDOWN' && data.cooldownSeconds) {
        setPendingAuth({
          email: email.trim().toLowerCase(),
          name: name.trim(),
          expiresAt: null,
          resendAvailableAt: Date.now() + Number(data.cooldownSeconds) * 1000,
          notice: data.error,
        });
      }
      throw new AuthApiError(
        data.error || 'Registration failed.',
        res.status,
        data.code || 'REGISTER_FAILED',
        { cooldownSeconds: data.cooldownSeconds }
      );
    }

    const cleanName = name.trim();
    const cleanEmail = String(data.email || email).trim().toLowerCase();
    const unverifiedUser: UserAccount = {
      id: 'pending-verification',
      name: cleanName,
      email: cleanEmail,
      verified: false,
      authMode: 'verified-email',
      createdAt: new Date().toISOString(),
    };
    setAuthToken(null);
    setState((prev) => ({
      ...prev,
      user: unverifiedUser,
      lastPage: 'landing',
    }));
    setPendingAuth({
      email: cleanEmail,
      name: cleanName,
      expiresAt: data.expiresAt ?? null,
      resendAvailableAt: Date.now() + Number(data.resendCooldownSeconds ?? 60) * 1000,
      notice: data.message,
    });
    showToast('Verification code sent! Enter the 6-digit OTP to activate your account.', 'info');
  };

  const verifyAccountOtp = async (email: string, code: string) => {
    const res = await fetch('/api/auth/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new AuthApiError(
        data.error || 'Verification failed.',
        res.status,
        data.code || 'OTP_FAILED',
        { remainingAttempts: data.remainingAttempts }
      );
    }

    const verifiedUser: UserAccount = data.user;
    const token: string = data.token;
    setAuthToken(token);
    setPendingAuth(null);

    setState((prev) => {
      const serverSlice =
        data.savedState && typeof data.savedState === 'object'
          ? hydrateWorkspaceSlice(data.savedState as Partial<PersistedState>)
          : null;
      const baseSlice = serverSlice ?? {
        profile: {
          ...prev.profile,
          fullName: verifiedUser.name,
          email: verifiedUser.email,
        },
        fitWeights: prev.fitWeights,
        savedUniversityIds: prev.savedUniversityIds,
        savedScholarshipIds: prev.savedScholarshipIds,
        compareIds: prev.compareIds,
        recentlyViewedIds: prev.recentlyViewedIds,
        applications: prev.applications,
        counsellorMessages: prev.counsellorMessages,
      };
      return {
        ...prev,
        ...baseSlice,
        user: verifiedUser,
        lastPage: 'dashboard',
      };
    });

    showToast(`Email verified! Welcome to UniPath, ${verifiedUser.name}.`);
    setPage('dashboard');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const resendAccountOtp = async (email: string) => {
    const res = await fetch('/api/auth/resend-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (data.code === 'RESEND_COOLDOWN' && data.cooldownSeconds) {
        setPendingAuth((prev) =>
          prev
            ? {
                ...prev,
                resendAvailableAt: Date.now() + Number(data.cooldownSeconds) * 1000,
              }
            : prev
        );
      }
      throw new AuthApiError(
        data.error || 'Could not resend verification code.',
        res.status,
        data.code || 'RESEND_FAILED',
        { cooldownSeconds: data.cooldownSeconds }
      );
    }

    setPendingAuth((prev) => ({
      email: String(data.email || email).trim().toLowerCase(),
      name: prev?.name,
      expiresAt: data.expiresAt ?? null,
      resendAvailableAt: Date.now() + Number(data.resendCooldownSeconds ?? 60) * 1000,
      notice: data.message,
    }));
    showToast('New 6-digit verification code sent.', 'info');
  };

  const cancelPendingVerification = () => {
    setPendingAuth(null);
    setAuthToken(null);
    setState((prev) => ({ ...prev, user: null }));
  };

  const loginAccount = async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 403 && data.code === 'EMAIL_NOT_VERIFIED') {
        const cleanEmail = String(data.email || email).trim().toLowerCase();
        setAuthToken(null);
        setState((prev) => ({
          ...prev,
          user: {
            id: 'pending-verification',
            name: cleanEmail.split('@')[0],
            email: cleanEmail,
            verified: false,
            authMode: 'verified-email',
            createdAt: new Date().toISOString(),
          },
          lastPage: 'landing',
        }));
        setPendingAuth({
          email: cleanEmail,
          expiresAt: data.expiresAt ?? null,
          resendAvailableAt: data.resendCooldownSeconds
            ? Date.now() + Number(data.resendCooldownSeconds) * 1000
            : null,
          notice: data.error,
        });
      }
      throw new AuthApiError(
        data.error || 'Sign in failed.',
        res.status,
        data.code || 'LOGIN_FAILED',
        { cooldownSeconds: data.resendCooldownSeconds }
      );
    }

    const verifiedUser: UserAccount = data.user;
    const token: string = data.token;
    setAuthToken(token);
    setPendingAuth(null);

    setState((prev) => {
      const serverSlice =
        data.savedState && typeof data.savedState === 'object'
          ? hydrateWorkspaceSlice(data.savedState as Partial<PersistedState>)
          : null;
      return {
        ...prev,
        ...(serverSlice ?? {
          profile: {
            ...prev.profile,
            fullName: verifiedUser.name,
            email: verifiedUser.email,
          },
        }),
        user: verifiedUser,
        lastPage: 'dashboard',
      };
    });

    showToast(`Welcome back, ${verifiedUser.name}.`);
    setPage('dashboard');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const logout = async () => {
    const token = authToken;
    setAuthToken(null);
    setPendingAuth(null);
    if (token) {
      fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {
        // Ignore network errors on logout
      });
    }
    setState((prev) => ({ ...prev, user: null, lastPage: 'landing' }));
    showToast('Signed out of UniPath.', 'info');
    setPage('landing');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const updateProfile = (next: StudentProfile) => {
    if (!ensureVerifiedForMutation()) return;
    setState((prev) => ({
      ...prev,
      profile: next,
      user: prev.user ? { ...prev.user, name: next.fullName, email: prev.user.authMode === 'verified-email' ? prev.user.email : next.email } : prev.user,
    }));
    showToast('Student profile saved and recommendations updated.');
  };

  const updateFitWeights = (next: FitWeights) => {
    if (!ensureVerifiedForMutation()) return;
    setState((prev) => ({ ...prev, fitWeights: next }));
  };

  const toggleSaveUniversity = (id: string) => {
    if (!ensureVerifiedForMutation()) return;
    setState((prev) => {
      const exists = prev.savedUniversityIds.includes(id);
      const next = exists
        ? prev.savedUniversityIds.filter((item) => item !== id)
        : [id, ...prev.savedUniversityIds];
      const uniName = UNIVERSITIES.find((u) => u.id === id)?.shortName ?? 'University';
      showToast(exists ? `Removed ${uniName} from saved.` : `Saved ${uniName}.`, 'info');
      return { ...prev, savedUniversityIds: next };
    });
  };

  const toggleSaveScholarship = (id: string) => {
    if (!ensureVerifiedForMutation()) return;
    setState((prev) => {
      const exists = prev.savedScholarshipIds.includes(id);
      const next = exists
        ? prev.savedScholarshipIds.filter((item) => item !== id)
        : [id, ...prev.savedScholarshipIds];
      showToast(exists ? 'Removed scholarship from saved.' : 'Scholarship saved.', 'info');
      return { ...prev, savedScholarshipIds: next };
    });
  };

  const toggleCompareUniversity = (id: string) => {
    if (!ensureVerifiedForMutation()) return;
    setState((prev) => {
      const exists = prev.compareIds.includes(id);
      if (exists) {
        return { ...prev, compareIds: prev.compareIds.filter((x) => x !== id) };
      }
      if (prev.compareIds.length >= 4) {
        showToast('Comparison supports up to 4 universities at once. Remove one first.', 'error');
        return prev;
      }
      const uniName = UNIVERSITIES.find((u) => u.id === id)?.shortName ?? 'University';
      showToast(`Added ${uniName} to comparison.`);
      return { ...prev, compareIds: [...prev.compareIds, id] };
    });
  };

  const clearCompare = () => {
    if (!ensureVerifiedForMutation()) return;
    setState((prev) => ({ ...prev, compareIds: [] }));
  };

  const recordRecentlyViewed = (id: string) => {
    if (state.user && !state.user.verified) return;
    setState((prev) => {
      const filtered = prev.recentlyViewedIds.filter((x) => x !== id);
      return { ...prev, recentlyViewedIds: [id, ...filtered].slice(0, 6) };
    });
  };

  const addApplication = (universityId: string, programName: string, personalDeadline: string) => {
    if (!ensureVerifiedForMutation()) return;
    const newApp: ApplicationRecord = {
      id: `app-${Date.now()}`,
      universityId,
      programName,
      status: 'Interested',
      personalDeadline,
      notes: '',
      checklist: [
        { id: `chk-${Date.now()}-1`, label: 'Academic Transcripts & Certificates', done: false },
        { id: `chk-${Date.now()}-2`, label: 'CNIC / Passport Copy', done: false },
        { id: `chk-${Date.now()}-3`, label: 'Entry Test Registration', done: false },
        { id: `chk-${Date.now()}-4`, label: 'Online Application Submission', done: false },
      ],
      updatedAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, applications: [newApp, ...prev.applications] }));
    showToast('Added to Admission Tracker.');
  };

  const updateApplicationStatus = (appId: string, status: ApplicationStatus) => {
    if (!ensureVerifiedForMutation()) return;
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === appId ? { ...a, status, updatedAt: new Date().toISOString() } : a
      ),
    }));
  };

  const updateApplicationNotes = (appId: string, notes: string) => {
    if (!ensureVerifiedForMutation()) return;
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === appId ? { ...a, notes, updatedAt: new Date().toISOString() } : a
      ),
    }));
  };

  const updateApplicationDeadline = (appId: string, personalDeadline: string) => {
    if (!ensureVerifiedForMutation()) return;
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === appId ? { ...a, personalDeadline, updatedAt: new Date().toISOString() } : a
      ),
    }));
  };

  const toggleChecklistItem = (appId: string, itemId: string) => {
    if (!ensureVerifiedForMutation()) return;
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === appId
          ? {
              ...a,
              checklist: a.checklist.map((c) => (c.id === itemId ? { ...c, done: !c.done } : c)),
              updatedAt: new Date().toISOString(),
            }
          : a
      ),
    }));
  };

  const addChecklistItem = (appId: string, label: string) => {
    if (!ensureVerifiedForMutation()) return;
    const clean = label.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === appId
          ? {
              ...a,
              checklist: [...a.checklist, { id: `chk-${Date.now()}`, label: clean, done: false }],
              updatedAt: new Date().toISOString(),
            }
          : a
      ),
    }));
  };

  const removeApplication = (appId: string) => {
    if (!ensureVerifiedForMutation()) return;
    setState((prev) => ({
      ...prev,
      applications: prev.applications.filter((a) => a.id !== appId),
    }));
    showToast('Removed application from tracker.', 'info');
  };

  const addCounsellorMessage = (msg: CounsellorMessage) => {
    if (!ensureVerifiedForMutation()) return;
    setState((prev) => ({
      ...prev,
      counsellorMessages: [...prev.counsellorMessages, msg],
    }));
  };

  const clearCounsellorMessages = () => {
    if (!ensureVerifiedForMutation()) return;
    setState((prev) => ({ ...prev, counsellorMessages: DEFAULT_COUNSELLOR_MESSAGES }));
    showToast('Started a fresh counselling conversation.', 'info');
  };

  const resetDemoData = () => {
    if (!ensureVerifiedForMutation()) return;
    setState((prev) => ({
      ...DEFAULT_PERSISTED,
      user: prev.user,
      lastPage: prev.lastPage,
    }));
    showToast('Workspace data restored to defaults.', 'info');
  };

  const value = useMemo<UniPathContextValue>(
    () => ({
      page,
      selectedUniversityId,
      selectedScholarshipId,
      initialExplorerQuery,
      user: state.user,
      pendingAuth,
      profile: state.profile,
      fitWeights: state.fitWeights,
      savedUniversityIds: state.savedUniversityIds,
      savedScholarshipIds: state.savedScholarshipIds,
      compareIds: state.compareIds,
      recentlyViewedIds: state.recentlyViewedIds,
      applications: state.applications,
      counsellorMessages: state.counsellorMessages,
      toast,
      navigate,
      showToast,
      dismissToast,
      signInDemo,
      loginAccount,
      registerAccount,
      verifyAccountOtp,
      resendAccountOtp,
      cancelPendingVerification,
      logout,
      updateProfile,
      updateFitWeights,
      toggleSaveUniversity,
      toggleSaveScholarship,
      toggleCompareUniversity,
      clearCompare,
      recordRecentlyViewed,
      addApplication,
      updateApplicationStatus,
      updateApplicationNotes,
      updateApplicationDeadline,
      toggleChecklistItem,
      addChecklistItem,
      removeApplication,
      addCounsellorMessage,
      clearCounsellorMessages,
      resetDemoData,
    }),
    [page, selectedUniversityId, selectedScholarshipId, initialExplorerQuery, state, pendingAuth, toast]
  );

  return <UniPathContext.Provider value={value}>{children}</UniPathContext.Provider>;
}

export function useUniPath() {
  const ctx = useContext(UniPathContext);
  if (!ctx) {
    throw new Error('useUniPath must be used inside UniPathProvider');
  }
  return ctx;
}
