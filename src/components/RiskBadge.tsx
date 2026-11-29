'use client';

import React from 'react';
import { RiskLevel, Severity } from '@/types/security';
import { AlertCircle, CheckCircle2, AlertTriangle, ShieldCheck, HelpCircle } from 'lucide-react';

interface RiskBadgeProps {
  level: RiskLevel;
  score?: number;
  size?: 'sm' | 'md' | 'lg';
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ level, score, size = 'md' }) => {
  const getBadgeConfig = () => {
    switch (level) {
      case 'CRITICAL':
        return {
          bg: 'bg-red-500/15 border-red-500/40 text-red-400',
          dot: 'bg-red-500 animate-pulse',
          icon: AlertCircle,
          label: 'CRITICAL THREAT',
        };
      case 'HIGH':
        return {
          bg: 'bg-orange-500/15 border-orange-500/40 text-orange-400',
          dot: 'bg-orange-500',
          icon: AlertTriangle,
          label: 'HIGH RISK',
        };
      case 'MODERATE':
        return {
          bg: 'bg-amber-500/15 border-amber-500/40 text-amber-300',
          dot: 'bg-amber-400',
          icon: AlertTriangle,
          label: 'MODERATE RISK',
        };
      case 'LOW':
        return {
          bg: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400',
          dot: 'bg-emerald-400',
          icon: ShieldCheck,
          label: 'LOW RISK',
        };
      case 'UNKNOWN':
      default:
        return {
          bg: 'bg-slate-500/15 border-slate-500/40 text-slate-300',
          dot: 'bg-slate-400',
          icon: HelpCircle,
          label: 'INSUFFICIENT DATA',
        };
    }
  };

  const config = getBadgeConfig();
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs gap-1.5',
    md: 'px-3 py-1 text-xs font-semibold gap-2',
    lg: 'px-4 py-2 text-sm font-bold gap-2.5',
  };

  return (
    <div className={`inline-flex items-center rounded-full border font-mono tracking-wider ${config.bg} ${sizeClasses[size]}`}>
      <span className={`w-2 h-2 rounded-full ${config.dot}`}></span>
      <Icon className="w-3.5 h-3.5" />
      <span>{config.label}</span>
      {score !== undefined && (
        <span className="opacity-80 pl-1 border-l border-current/20">
          {score}/100
        </span>
      )}
    </div>
  );
};
