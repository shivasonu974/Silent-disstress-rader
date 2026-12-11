import {
  DEFAULT_SETTINGS,
  INITIAL_CHECKINS,
  INITIAL_REFERRALS,
} from '../data/demoStudents';
import type { CheckInRecord, MentorSettings, ReferralRecord } from '../types';

const KEYS = {
  AUTH: 'sdr_auth_v1',
  CHECKINS: 'sdr_checkins_v1',
  REFERRALS: 'sdr_referrals_v1',
  SETTINGS: 'sdr_settings_v1',
} as const;

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

export function loadAuthState(): boolean {
  return safeRead<boolean>(KEYS.AUTH, false);
}

export function saveAuthState(isAuthenticated: boolean): void {
  safeWrite(KEYS.AUTH, isAuthenticated);
}

export function loadCheckIns(): CheckInRecord[] {
  return safeRead<CheckInRecord[]>(KEYS.CHECKINS, INITIAL_CHECKINS);
}

export function saveCheckIns(records: CheckInRecord[]): void {
  safeWrite(KEYS.CHECKINS, records);
}

export function loadReferrals(): ReferralRecord[] {
  return safeRead<ReferralRecord[]>(KEYS.REFERRALS, INITIAL_REFERRALS);
}

export function saveReferrals(records: ReferralRecord[]): void {
  safeWrite(KEYS.REFERRALS, records);
}

export function loadSettings(): MentorSettings {
  return safeRead<MentorSettings>(KEYS.SETTINGS, DEFAULT_SETTINGS);
}

export function saveSettings(settings: MentorSettings): void {
  safeWrite(KEYS.SETTINGS, settings);
}

export function resetAllDemoData(): {
  checkIns: CheckInRecord[];
  referrals: ReferralRecord[];
  settings: MentorSettings;
} {
  saveCheckIns(INITIAL_CHECKINS);
  saveReferrals(INITIAL_REFERRALS);
  saveSettings(DEFAULT_SETTINGS);
  return {
    checkIns: INITIAL_CHECKINS,
    referrals: INITIAL_REFERRALS,
    settings: DEFAULT_SETTINGS,
  };
}
