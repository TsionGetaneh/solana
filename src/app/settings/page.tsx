'use client';

import React, { useState } from 'react';
import { Settings, Shield, Server, Cpu, Database, Save, Check } from 'lucide-react';

export default function SettingsPage() {
  const [rpcUrl, setRpcUrl] = useState('https://api.devnet.solana.com');
  const [useGemini, setUseGemini] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-8 py-4 max-w-3xl mx-auto">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono text-emerald-400 mb-2">
          <Settings className="w-3.5 h-3.5" />
          <span>APPLICATION CONFIGURATION</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">Sentinel Settings</h1>
        <p className="text-sm text-slate-400 mt-1">
          Configure Solana cluster endpoints, RPC providers, and AI reasoning modes.
        </p>
      </div>

      <form onSubmit={handleSave} className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <label className="text-xs font-mono uppercase text-slate-300 flex items-center gap-2">
            <Server className="w-4 h-4 text-emerald-400" />
            <span>Solana RPC Endpoint (Devnet / Custom)</span>
          </label>
          <input
            type="text"
            value={rpcUrl}
            onChange={(e) => setRpcUrl(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
          />
          <p className="text-[11px] text-slate-500 font-mono">
            Default: Official Solana Devnet RPC. Supports Helius, QuickNode, or Alchemy RPC nodes.
          </p>
        </div>

        <div className="space-y-2 pt-4 border-t border-slate-800">
          <label className="text-xs font-mono uppercase text-slate-300 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-sky-400" />
            <span>Gemini AI Security Reasoning Engine</span>
          </label>
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="ai-toggle"
              checked={useGemini}
              onChange={(e) => setUseGemini(e.target.checked)}
              className="w-4 h-4 text-emerald-500 rounded bg-slate-900 border-slate-800 focus:ring-emerald-500"
            />
            <label htmlFor="ai-toggle" className="text-xs text-slate-300 cursor-pointer">
              Enable Gemini AI explanations for technical findings
            </label>
          </div>
          <p className="text-[11px] text-slate-500 font-mono">
            When disabled or when GEMINI_API_KEY is unset, the engine uses deterministic rule-based explanations.
          </p>
        </div>

        <div className="space-y-2 pt-4 border-t border-slate-800">
          <label className="text-xs font-mono uppercase text-slate-300 flex items-center gap-2">
            <Database className="w-4 h-4 text-purple-400" />
            <span>Database Storage Mode</span>
          </label>
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-xs text-slate-400 font-mono">
            Supabase PostgreSQL sync: <span className="text-emerald-400">ACTIVE (HYBRID IN-MEMORY CACHE)</span>
          </div>
        </div>

        <div className="pt-4 flex items-center justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 transition"
          >
            {saved ? (
              <>
                <Check className="w-4 h-4" />
                <span>Saved!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Configuration</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
