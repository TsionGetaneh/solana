'use client';

import React from 'react';
import Link from 'next/link';
import { History, ShieldCheck, ArrowRight } from 'lucide-react';

export default function ScanHistoryPage() {
  const sampleHistory = [
    {
      id: 'sc-1',
      target: '11111111111111111111111111111111',
      type: 'wallet',
      risk: 'LOW',
      score: 5,
      date: '2026-11-28 21:10 UTC',
    },
    {
      id: 'sc-2',
      target: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
      type: 'token',
      risk: 'MODERATE',
      score: 40,
      date: '2026-11-28 19:44 UTC',
    },
    {
      id: 'sc-3',
      target: 'phantom-airdrop-claim.com',
      type: 'url',
      risk: 'CRITICAL',
      score: 95,
      date: '2026-11-28 16:30 UTC',
    },
  ];

  return (
    <div className="space-y-8 py-4 max-w-4xl mx-auto">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono text-emerald-400 mb-2">
          <History className="w-3.5 h-3.5" />
          <span>AUDIT TRAIL</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">Security Scan History</h1>
        <p className="text-sm text-slate-400 mt-1">
          Review recent heuristic audit requests, risk scores, and AI findings across your workspace.
        </p>
      </div>

      <div className="space-y-3">
        {sampleHistory.map((h) => (
          <div
            key={h.id}
            className="glass-panel rounded-2xl p-5 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-slate-300 uppercase">
                  {h.type}
                </span>
                <span className="text-sm font-mono font-bold text-white">{h.target}</span>
              </div>
              <div className="text-xs text-slate-500 font-mono">Timestamp: {h.date}</div>
            </div>

            <div className="flex items-center gap-4">
              <span
                className={`px-3 py-1 rounded-full text-xs font-mono font-bold ${
                  h.risk === 'CRITICAL'
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                    : h.risk === 'MODERATE'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                }`}
              >
                {h.risk} ({h.score}/100)
              </span>

              <Link
                href={`/scanner/${h.type}`}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
              >
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
