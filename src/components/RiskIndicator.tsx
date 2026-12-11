import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { ReferralStatus, RiskLevel } from '../types';

interface RiskIndicatorProps {
  level: RiskLevel;
  score?: number;
  showScore?: boolean;
}

export function RiskIndicator({ level, score, showScore = false }: RiskIndicatorProps) {
  if (level === 'Priority Support') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap shrink-0">
        <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0" aria-hidden="true" />
        <span>Priority Support</span>
        {showScore && typeof score === 'number' && (
          <span className="font-mono tabular-nums text-red-600">({score})</span>
        )}
      </span>
    );
  }

  if (level === 'Needs Check-In') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap shrink-0">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
        <span>Needs Check-In</span>
        {showScore && typeof score === 'number' && (
          <span className="font-mono tabular-nums text-amber-600">({score})</span>
        )}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap shrink-0">
      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
      <span>Normal</span>
      {showScore && typeof score === 'number' && (
        <span className="font-mono tabular-nums text-emerald-600">({score})</span>
      )}
    </span>
  );
}

export function getScoreTextColor(level: RiskLevel): string {
  if (level === 'Priority Support') return 'text-red-700';
  if (level === 'Needs Check-In') return 'text-amber-700';
  return 'text-emerald-700';
}

export function getScoreBarColor(level: RiskLevel): string {
  if (level === 'Priority Support') return 'bg-red-600';
  if (level === 'Needs Check-In') return 'bg-amber-500';
  return 'bg-emerald-600';
}

export function getReferralStatusColor(status: ReferralStatus): string {
  switch (status) {
    case 'Submitted':
      return 'text-blue-700';
    case 'Under Review':
      return 'text-amber-700';
    case 'Appointment Scheduled':
      return 'text-indigo-700';
    case 'Resolved':
      return 'text-emerald-700';
  }
}
