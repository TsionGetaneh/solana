'use client';

import React from 'react';
import { Finding, RiskAssessment } from '@/types/security';
import { RiskBadge } from './RiskBadge';
import { Cpu, CheckCircle2, Shield, Info, ArrowRight, ExternalLink } from 'lucide-react';

interface FindingsListProps {
  assessment: RiskAssessment;
  aiExplanation?: any;
}

export const FindingsList: React.FC<FindingsListProps> = ({ assessment, aiExplanation }) => {
  return (
    <div className="space-y-6">
      {/* Header Overview Card */}
      <div className="glass-panel-glow rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-slate-400 mb-1">
              Target Analyzed ({assessment.scanType.toUpperCase()})
            </div>
            <div className="text-lg sm:text-xl font-mono font-bold text-white break-all">
              {assessment.target}
            </div>
          </div>
          <div className="flex-shrink-0">
            <RiskBadge level={assessment.riskLevel} score={assessment.overallScore} size="lg" />
          </div>
        </div>

        {/* AI Analyst Explanation Card */}
        {aiExplanation && (
          <div className="mt-6 rounded-xl bg-slate-900/90 border border-emerald-500/30 p-5 shadow-lg">
            <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm mb-3">
              <Cpu className="w-4 h-4" />
              <span>GEMINI AI SECURITY EXPLANATION</span>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed mb-4">
              {aiExplanation.summary}
            </p>
            {aiExplanation.beginner_friendly_summary && (
              <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/20 text-xs text-emerald-300">
                <span className="font-bold">Simple Takeaway: </span>
                {aiExplanation.beginner_friendly_summary}
              </div>
            )}

            {aiExplanation.recommendations && aiExplanation.recommendations.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-800/80">
                <div className="text-xs uppercase font-mono tracking-wider text-slate-400 mb-2">
                  Recommended Protective Actions:
                </div>
                <ul className="space-y-1.5">
                  {aiExplanation.recommendations.map((rec: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                      <ArrowRight className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Structured Technical Findings */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-mono uppercase tracking-wider text-slate-400">
            Detection Engine Findings ({assessment.findings.length})
          </h3>
          <span className="text-xs text-slate-500 font-mono">
            Deterministic Heuristic Rules
          </span>
        </div>

        {assessment.findings.map((f: Finding, idx: number) => {
          const isDanger = f.severity === 'CRITICAL' || f.severity === 'HIGH';
          const isWarn = f.severity === 'MEDIUM';

          return (
            <div
              key={idx}
              className={`rounded-xl p-5 border transition ${
                isDanger
                  ? 'bg-red-950/20 border-red-500/30'
                  : isWarn
                  ? 'bg-amber-950/20 border-amber-500/30'
                  : 'bg-slate-900/40 border-slate-800'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                      isDanger
                        ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                        : isWarn
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    }`}
                  >
                    {f.severity}
                  </span>
                  <h4 className="text-sm font-semibold text-white">{f.ruleName}</h4>
                </div>
                <div className="text-xs font-mono text-slate-400">
                  Confidence: <span className="text-slate-200">{f.confidence}%</span>
                </div>
              </div>

              <p className="text-xs text-slate-300 mt-1 leading-relaxed">{f.description}</p>

              {f.evidence && (
                <div className="mt-3 p-2.5 rounded bg-black/40 border border-slate-800/80 font-mono text-[11px] text-slate-400 break-all">
                  <span className="text-slate-500">Evidence: </span>
                  {f.evidence}
                </div>
              )}

              {f.recommendedAction && (
                <div className="mt-2.5 text-xs text-emerald-400/90 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Action: {f.recommendedAction}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
