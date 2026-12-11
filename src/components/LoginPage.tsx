import React, { useState } from 'react';
import { ShieldCheck, ArrowRight, Lock, Mail, AlertCircle } from 'lucide-react';

interface LoginPageProps {
  onLoginSuccess: () => void;
}

const DEMO_EMAIL = 'ravi@college.edu';
const DEMO_PASS = 'mentor123';

export function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setError('Please enter both your faculty email and password.');
      return;
    }
    if (trimmedEmail === DEMO_EMAIL && password === DEMO_PASS) {
      setError('');
      onLoginSuccess();
    } else {
      setError('Invalid credentials. Use the demo faculty mentor account listed below.');
    }
  };

  const handleUseDemo = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASS);
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Left Institutional Panel */}
      <div className="lg:w-[46%] bg-[#0B1528] text-white p-8 lg:p-14 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-white" aria-hidden="true" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-white">
              Silent Distress Radar
            </span>
          </div>

          <div className="mt-12 lg:mt-20 max-w-md">
            <p className="text-sm font-medium text-blue-300">
              University Student Success Portal
            </p>
            <h1 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight text-white leading-tight">
              Early academic support starts with timely faculty awareness.
            </h1>
            <p className="mt-5 text-sm lg:text-base text-slate-300 leading-relaxed">
              Monitor attendance drift, missed coursework, and engagement shifts against each
              student&apos;s own 30-day baseline so mentors can reach out before small struggles
              escalate.
            </p>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 max-w-md space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="font-mono text-2xl font-semibold text-white tabular-nums">30</p>
              <p className="text-xs text-slate-400 mt-1">Assigned Mentees</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-white tabular-nums">30-Day</p>
              <p className="text-xs text-slate-400 mt-1">Personal Baseline</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-white tabular-nums">24h</p>
              <p className="text-xs text-slate-400 mt-1">Referral Target</p>
            </div>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Early-warning engagement prototype for faculty mentoring workflows. Risk scores
            reflect academic activity patterns and are not a medical or mental-health diagnosis.
          </p>
        </div>
      </div>

      {/* Right Sign-In Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-xl border border-slate-200 p-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Faculty Mentor Sign In</h2>
              <p className="mt-2 text-sm text-slate-600">
                Sign in to access your assigned student cohort and daily check-in queue.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
              <div>
                <label
                  htmlFor="mentor-email"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Faculty Email
                </label>
                <div className="relative">
                  <Mail
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="mentor-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="ravi@college.edu"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="mentor-password"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="mentor-password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Enter password"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700"
                >
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 cursor-pointer"
              >
                <span>Sign In to Mentor Dashboard</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>

            {/* Visible Demo Credentials Box */}
            <div className="mt-7 pt-6 border-t border-slate-200">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-700">
                  Demo Faculty Credentials
                </p>
                <button
                  type="button"
                  onClick={handleUseDemo}
                  className="text-xs font-semibold text-blue-700 hover:text-blue-800 underline underline-offset-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Fill Demo Credentials
                </button>
              </div>
              <div className="mt-3 rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-3 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Email</span>
                  <span className="font-mono font-medium text-slate-900">ravi@college.edu</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Password</span>
                  <span className="font-mono font-medium text-slate-900">mentor123</span>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-slate-500">
            Silent Distress Radar · ServiceNow Innovation Challenge, Track 02
          </p>
        </div>
      </div>
    </div>
  );
}
