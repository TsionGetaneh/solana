'use client';

import React, { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { FindingsList } from '@/components/FindingsList';
import { ThreatReportModal } from '@/components/ThreatReportModal';
import { ShieldCheck, Search, Loader2, AlertCircle, ArrowRight } from 'lucide-react';

export default function WalletScannerPage() {
  const { publicKey, connected } = useWallet();
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ assessment: any; aiExplanation: any } | null>(null);

  const handleScan = async (targetAddress?: string) => {
    const scanTarget = targetAddress || address;
    if (!scanTarget.trim()) {
      setError('Please enter a valid Solana wallet address.');
      return;
    }

    setError(null);
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch('/api/scan/wallet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address: scanTarget.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to scan wallet');
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Network error scanning wallet.');
    } finally {
      setLoading(false);
    }
  };

  const handleUseConnectedWallet = () => {
    if (publicKey) {
      const pub = publicKey.toBase58();
      setAddress(pub);
      handleScan(pub);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto py-4">
      {/* Page Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-xs font-mono text-emerald-400">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>SOLANA RPC WALLET HEURISTICS</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">Wallet Security Scanner</h1>
        <p className="text-sm text-slate-400">
          Analyze any Solana public key for balance anomalies, dormant burner traits, abnormal burst velocities, high failure rates, and known drainer signatures.
        </p>
      </div>

      {/* Input Search Box */}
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
              placeholder="Paste Solana Wallet Address (e.g. 7xKXtg... or v6nE4...)"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white font-mono placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Scanning...</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>Scan Wallet</span>
              </>
            )}
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
          <div className="flex items-center gap-2 text-slate-400">
            <span>Quick test:</span>
            <button
              type="button"
              onClick={() => {
                const sample = '11111111111111111111111111111111';
                setAddress(sample);
                handleScan(sample);
              }}
              className="text-emerald-400 hover:underline font-mono"
            >
              System Program
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => {
                const sample = 'Hack3r1111111111111111111111111111111111111';
                setAddress(sample);
                handleScan(sample);
              }}
              className="text-red-400 hover:underline font-mono"
            >
              Flagged Drainer
            </button>
          </div>

          {connected && publicKey && (
            <button
              type="button"
              onClick={handleUseConnectedWallet}
              className="text-sky-400 hover:underline flex items-center gap-1 font-mono"
            >
              <span>Scan My Connected Wallet ({publicKey.toBase58().slice(0, 4)}...{publicKey.toBase58().slice(-4)})</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/30 text-sm text-red-400 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Results View */}
      {result && (
        <div className="space-y-6 animate-in fade-in">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">Scan Assessment Report</h2>
            <ThreatReportModal
              initialTarget={result.assessment.target}
              initialType="wallet"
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
