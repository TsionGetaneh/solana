'use client';

import React, { useEffect, useState } from 'react';
import { ThreatReportModal } from '@/components/ThreatReportModal';
import { ThreatReport } from '@/types/security';
import {
  AlertTriangle,
  ShieldAlert,
  ExternalLink,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Layers,
} from 'lucide-react';

export default function ThreatIntelligencePage() {
  const [reports, setReports] = useState<ThreatReport[]>([]);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');

  const fetchReports = async () => {
    try {
      const res = await fetch('/api/reports');
      const data = await res.json();
      if (data.reports) setReports(data.reports);
    } catch (err) {
      console.warn('Failed to fetch threat reports:', err);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const filteredReports = reports.filter((r) => {
    const matchesSearch =
      r.target.toLowerCase().includes(search.toLowerCase()) ||
      r.description.toLowerCase().includes(search.toLowerCase()) ||
      r.category.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === 'all' || r.threatType === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-8 py-4">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/30 text-xs font-mono text-red-400 mb-2">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>SOLANA DEVNET THREAT REGISTRY</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Community Threat Intelligence</h1>
          <p className="text-sm text-slate-400 mt-1">
            Browse verified community incident reports, indexed drainer scripts, phishing portals, and freeze-locked tokens.
          </p>
        </div>
        <ThreatReportModal onReportSubmitted={fetchReports} />
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
          <input
            type="text"
            placeholder="Search target, category, hash..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white focus:outline-none focus:border-red-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <div className="flex rounded-lg bg-slate-900 p-1 border border-slate-800 text-xs font-mono">
            {['all', 'wallet', 'token', 'url'].map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-3 py-1 rounded-md uppercase transition ${
                  filterType === t
                    ? 'bg-red-500/20 text-red-400 font-bold border border-red-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Threat Registry List */}
      <div className="space-y-4">
        {filteredReports.length === 0 ? (
          <div className="glass-panel rounded-2xl p-12 text-center space-y-3">
            <ShieldAlert className="w-10 h-10 text-slate-600 mx-auto" />
            <h4 className="text-base font-bold text-white">No threats found</h4>
            <p className="text-xs text-slate-400">No threat reports matching your current filter criteria.</p>
          </div>
        ) : (
          filteredReports.map((r) => {
            const isVerified = r.status === 'verified';
            return (
              <div
                key={r.id}
                className="glass-panel rounded-2xl p-6 border border-slate-800 hover:border-slate-700 transition space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded-lg bg-red-500/15 border border-red-500/30 text-red-400 font-mono text-xs font-bold uppercase">
                      {r.category}
                    </span>
                    <span className="text-sm font-mono font-bold text-white break-all">
                      {r.target}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono flex items-center gap-1.5 ${
                        isVerified
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {isVerified ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                      <span>{isVerified ? 'VERIFIED ON-CHAIN' : 'COMMUNITY REPORT'}</span>
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{r.description}</p>

                {r.evidence && (
                  <div className="p-3 rounded-lg bg-black/40 border border-slate-800/80 font-mono text-[11px] text-slate-400">
                    <span className="text-slate-500">Evidence details: </span>
                    {r.evidence}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-800/60 text-[11px] font-mono text-slate-500">
                  <div className="flex items-center gap-3 truncate">
                    <span>Report Hash: {r.reportHash.slice(0, 16)}...</span>
                    {r.reporterWallet && (
                      <span>Reporter: {r.reporterWallet.slice(0, 4)}...{r.reporterWallet.slice(-4)}</span>
                    )}
                  </div>

                  {r.explorerUrl && (
                    <a
                      href={r.explorerUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-400 hover:underline flex-shrink-0"
                    >
                      <span>Solana Devnet Memo</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
