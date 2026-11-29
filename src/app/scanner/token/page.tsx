'use client';

import React, { useState } from 'react';
import { FindingsList } from '@/components/FindingsList';
import { ThreatReportModal } from '@/components/ThreatReportModal';
import { Coins, Search, Loader2, AlertCircle } from 'lucide-react';

export default function TokenScannerPage() {
  const [mint, setMint] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ assessment: any; aiExplanation: any } | null>(null);

  const handleScan = async (targetMint?: string) => {
    const scanTarget = targetMint || mint;
    if (!scanTarget.trim()) {
      setError('Please enter a Solana SPL token mint address.');
      return;
    }

    setError(null);
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch('/api/scan/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mint: scanTarget.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to scan token mint');
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Network error scanning token mint.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto py-4">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/30 text-xs font-mono text-sky-400">
          <Coins className="w-3.5 h-3.5" />
          <span>SPL TOKEN & TOKEN-2022 AUDITOR</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">Token Mint Security Scanner</h1>
        <p className="text-sm text-slate-400">
          Inspect any Solana token mint account for active mint authorities (unlimited inflation), freeze authorities (honeypot/selling locks), and holder concentration risks.
        </p>
      </div>

      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleScan();
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Paste Token Mint Address (e.g. EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v)"
              value={mint}
              onChange={(e) => setMint(e.target.value)}
              className="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white font-mono placeholder:text-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm shadow-lg shadow-sky-500/20 transition disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Auditing...</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>Scan Token</span>
              </>
            )}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 pt-2 text-xs text-slate-400">
          <span>Quick test:</span>
          <button
            type="button"
            onClick={() => {
              const sample = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
              setMint(sample);
              handleScan(sample);
            }}
            className="text-sky-400 hover:underline font-mono"
          >
            USDC (Regulated Freeze Authority)
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => {
              const sample = 'Scam111111111111111111111111111111111111111';
              setMint(sample);
              handleScan(sample);
            }}
            className="text-red-400 hover:underline font-mono"
          >
            Honeypot Scam Mint
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/30 text-sm text-red-400 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="space-y-6 animate-in fade-in">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">Mint Security Assessment</h2>
            <ThreatReportModal
              initialTarget={result.assessment.target}
              initialType="token"
            />
          </div>
          <FindingsList
            assessment={result.assessment}
            aiExplanation={result.aiExplanation}
          />
        </div>
      )}
    </div>
  );
}
