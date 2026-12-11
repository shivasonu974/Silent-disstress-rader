/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Menu } from 'lucide-react';
import { DEMO_STUDENTS } from './data/demoStudents';
import type {
  CheckInRecord,
  MentorSettings,
  NavPage,
  ReferralRecord,
  ReferralStatus,
  RiskLevel,
} from './types';
import {
  computeCohortTrend,
  computeDashboardMetrics,
  enrichStudentsWithRisk,
} from './utils/riskEngine';
import {
  loadAuthState,
  loadCheckIns,
  loadReferrals,
  loadSettings,
  resetAllDemoData,
  saveAuthState,
  saveCheckIns,
  saveReferrals,
  saveSettings,
} from './utils/storage';
import { LoginPage } from './components/LoginPage';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { StudentsView } from './components/StudentsView';
import { CheckInTodayView } from './components/CheckInTodayView';
import { StudentDetailView } from './components/StudentDetailView';
import { ReferralsView } from './components/ReferralsView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { CheckInModal } from './components/CheckInModal';
import { ReferralModal } from './components/ReferralModal';

const PAGE_LABELS: Record<NavPage, string> = {
  dashboard: 'Dashboard',
  students: 'Students',
  'checkin-today': 'Check-In Today',
  referrals: 'Referrals',
  reports: 'Reports',
  settings: 'Settings',
};

function getInitialAuth(): boolean {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return true;
    }
  }
  return loadAuthState();
}

export default function App() {
  const mainRef = useRef<HTMLElement | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(getInitialAuth);
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Student directory search/filter state
  const [studentSearch, setStudentSearch] = useState('');
  const [studentRiskFilter, setStudentRiskFilter] = useState<'All' | RiskLevel>('All');

  // Persisted LocalStorage state
  const [checkIns, setCheckIns] = useState<CheckInRecord[]>(() => loadCheckIns());
  const [referrals, setReferrals] = useState<ReferralRecord[]>(() => loadReferrals());
  const [settings, setSettings] = useState<MentorSettings>(() => loadSettings());

  // Modals
  const [checkInModalStudentId, setCheckInModalStudentId] = useState<string | null>(null);
  const [referralModalState, setReferralModalState] = useState<{
    open: boolean;
    studentId?: string;
  }>({ open: false });

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [activePage, selectedStudentId]);

  // Dynamic risk calculation across all 30 students
  const studentsWithRisk = useMemo(() => enrichStudentsWithRisk(DEMO_STUDENTS), []);
  const metrics = useMemo(
    () => computeDashboardMetrics(studentsWithRisk, referrals),
    [studentsWithRisk, referrals]
  );
  const cohortTrend = useMemo(
    () => computeCohortTrend(studentsWithRisk),
    [studentsWithRisk]
  );

  const selectedStudent = useMemo(
    () => studentsWithRisk.find((s) => s.id === selectedStudentId) ?? null,
    [studentsWithRisk, selectedStudentId]
  );

  const checkInModalStudent = useMemo(
    () => studentsWithRisk.find((s) => s.id === checkInModalStudentId) ?? null,
    [studentsWithRisk, checkInModalStudentId]
  );

  const referralModalStudent = useMemo(
    () =>
      referralModalState.studentId
        ? studentsWithRisk.find((s) => s.id === referralModalState.studentId)
        : undefined,
    [studentsWithRisk, referralModalState.studentId]
  );

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    saveAuthState(true);
    setActivePage('dashboard');
    setSelectedStudentId(null);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    saveAuthState(false);
    setSelectedStudentId(null);
    setMobileMenuOpen(false);
  };

  const handleNavigate = (page: NavPage) => {
    setActivePage(page);
    setSelectedStudentId(null);
  };

  const handleNavigateFilteredStudents = (filter: 'All' | RiskLevel) => {
    setStudentRiskFilter(filter);
    setStudentSearch('');
    setActivePage('students');
    setSelectedStudentId(null);
  };

  const handleSaveCheckIn = (record: CheckInRecord) => {
    const updated = [record, ...checkIns];
    setCheckIns(updated);
    saveCheckIns(updated);
  };

  const handleSubmitReferral = (referral: ReferralRecord) => {
    const updated = [referral, ...referrals];
    setReferrals(updated);
    saveReferrals(updated);
  };

  const handleUpdateReferralStatus = (referralId: string, status: ReferralStatus) => {
    const updated = referrals.map((r) =>
      r.id === referralId ? { ...r, status } : r
    );
    setReferrals(updated);
    saveReferrals(updated);
  };

  const handleSaveSettings = (updated: MentorSettings) => {
    setSettings(updated);
    saveSettings(updated);
  };

  const handleResetDemoData = () => {
    const restored = resetAllDemoData();
    setCheckIns(restored.checkIns);
    setReferrals(restored.referrals);
    setSettings(restored.settings);
  };

  if (!isAuthenticated) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="h-screen overflow-hidden flex bg-slate-50 text-slate-900">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        checkInQueueCount={metrics.needsCheckInCount + metrics.prioritySupportCount}
        activeReferralsCount={metrics.activeReferrals}
        mentorName={settings.mentorName}
        mentorDepartment={settings.department}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Contextual Top Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={() => setSelectedStudentId(null)}
                className={`font-medium whitespace-nowrap cursor-pointer ${
                  selectedStudent
                    ? 'text-slate-500 hover:text-slate-900'
                    : 'text-slate-900'
                }`}
              >
                {PAGE_LABELS[activePage]}
              </button>
              {selectedStudent && (
                <>
                  <span className="text-slate-400" aria-hidden="true">
                    /
                  </span>
                  <span className="font-semibold text-slate-900 truncate">
                    {selectedStudent.name}
                  </span>
                </>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden md:inline text-xs text-slate-500 whitespace-nowrap">
              {settings.institution}
            </span>
            <button
              type="button"
              onClick={() =>
                setReferralModalState({
                  open: true,
                  studentId: selectedStudent?.id,
                })
              }
              className="px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Priority Warm Referral
            </button>
          </div>
        </header>

        {/* Main Workspace Content */}
        <main ref={mainRef} className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <div className="max-w-7xl mx-auto">
            {selectedStudent ? (
              <StudentDetailView
                student={selectedStudent}
                checkIns={checkIns}
                referrals={referrals}
                onBack={() => setSelectedStudentId(null)}
                onStartCheckIn={() => setCheckInModalStudentId(selectedStudent.id)}
                onStartReferral={() =>
                  setReferralModalState({ open: true, studentId: selectedStudent.id })
                }
              />
            ) : activePage === 'dashboard' ? (
              <DashboardView
                mentorName={settings.mentorName}
                metrics={metrics}
                trendData={cohortTrend}
                students={studentsWithRisk}
                checkIns={checkIns}
                onSelectStudent={(id) => setSelectedStudentId(id)}
                onNavigateFilteredStudents={handleNavigateFilteredStudents}
                onOpenCheckInQueue={() => handleNavigate('checkin-today')}
              />
            ) : activePage === 'students' ? (
              <StudentsView
                students={studentsWithRisk}
                searchQuery={studentSearch}
                riskFilter={studentRiskFilter}
                onSearchChange={setStudentSearch}
                onRiskFilterChange={setStudentRiskFilter}
                onSelectStudent={(id) => setSelectedStudentId(id)}
              />
            ) : activePage === 'checkin-today' ? (
              <CheckInTodayView
                students={studentsWithRisk}
                checkIns={checkIns}
                onSelectStudent={(id) => setSelectedStudentId(id)}
                onStartCheckIn={(id) => setCheckInModalStudentId(id)}
                onStartReferral={(id) =>
                  setReferralModalState({ open: true, studentId: id })
                }
              />
            ) : activePage === 'referrals' ? (
              <ReferralsView
                referrals={referrals}
                onUpdateStatus={handleUpdateReferralStatus}
                onSelectStudent={(id) => setSelectedStudentId(id)}
                onOpenNewReferral={() => setReferralModalState({ open: true })}
              />
            ) : activePage === 'reports' ? (
              <ReportsView
                metrics={metrics}
                trendData={cohortTrend}
                students={studentsWithRisk}
                checkIns={checkIns}
                referrals={referrals}
              />
            ) : (
              <SettingsView
                settings={settings}
                onSaveSettings={handleSaveSettings}
                onResetDemoData={handleResetDemoData}
              />
            )}
          </div>
        </main>
      </div>

      {/* Mentor Conversation Guide Modal */}
      {checkInModalStudent && (
        <CheckInModal
          student={checkInModalStudent}
          mentorName={settings.mentorName}
          onClose={() => setCheckInModalStudentId(null)}
          onSaveCheckIn={handleSaveCheckIn}
          onProceedToReferral={() => {
            const targetId = checkInModalStudent.id;
            setCheckInModalStudentId(null);
            setReferralModalState({ open: true, studentId: targetId });
          }}
        />
      )}

      {/* Priority Warm Referral Modal */}
      {referralModalState.open && (
        <ReferralModal
          student={referralModalStudent}
          allStudents={studentsWithRisk}
          existingReferrals={referrals}
          mentorName={settings.mentorName}
          onClose={() => setReferralModalState({ open: false })}
          onSubmitReferral={handleSubmitReferral}
          onViewReferrals={() => handleNavigate('referrals')}
        />
      )}
    </div>
  );
}
