'use client';

import React, { useState } from 'react';
import { FindingsList } from '@/components/FindingsList';
import { ThreatReportModal } from '@/components/ThreatReportModal';
import { Globe, Search, Loader2, AlertCircle } from 'lucide-react';

export default function PhishingScannerPage() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ assessment: any; aiExplanation: any } | null>(null);

  const handleScan = async (targetUrl?: string) => {
    const scanTarget = targetUrl || url;
    if (!scanTarget.trim()) {
      setError('Please enter a website URL.');
      return;
    }

    setError(null);
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch('/api/scan/url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: scanTarget.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to scan URL');
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Network error scanning URL.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto py-4">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-xs font-mono text-purple-400">
          <Globe className="w-3.5 h-3.5" />
          <span>HEURISTIC DRAINER & PHISHING RADAR</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">AI-Powered Phishing URL Scanner</h1>
        <p className="text-sm text-slate-400">
          Inspect suspicious Web3 dApp links for homograph/punycode impersonation, lookalike brand domains (e.g. fake Phantom/Jupiter), raw IP addresses, and malicious keywords.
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
              placeholder="Paste Website URL (e.g. phantom-airdrop-claim.com or jup.ag)"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white font-mono placeholder:text-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-purple-500 hover:bg-purple-400 text-white font-bold text-sm shadow-lg shadow-purple-500/20 transition disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Checking...</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>Scan URL</span>
              </>
            )}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 pt-2 text-xs text-slate-400">
          <span>Quick test:</span>
          <button
            type="button"
            onClick={() => {
              const sample = 'https://phantom-airdrop-claim.com';
              setUrl(sample);
              handleScan(sample);
            }}
            className="text-red-400 hover:underline font-mono"
          >
            Impersonation Scam URL
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => {
              const sample = 'https://jup.ag';
              setUrl(sample);
              handleScan(sample);
            }}
            className="text-emerald-400 hover:underline font-mono"
          >
            Official Jupiter dApp (Verified)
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
            <h2 className="text-xl font-bold text-white">URL Security Assessment</h2>
            <ThreatReportModal
              initialTarget={result.assessment.target}
              initialType="url"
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
