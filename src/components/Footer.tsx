'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldAlert, Terminal, Lock, Cpu, Github, ExternalLink } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="w-full border-t border-slate-800/80 bg-[#070b16] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Col */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-emerald-400" />
              <span className="font-bold tracking-wider text-white">SOLANA SENTINEL</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Your Wallet. Your Assets. Your Security.
              Advanced real-time heuristic security guardian powered by Gemini AI and Solana Devnet verifiable reporting.
            </p>
            <div className="text-[11px] text-slate-500 font-mono">
              Cluster: Solana Devnet (Active)
            </div>
          </div>

          {/* Scanners */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Security Scanners</h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li><Link href="/scanner/wallet" className="hover:text-emerald-400 transition">Wallet Risk Detection</Link></li>
              <li><Link href="/scanner/token" className="hover:text-emerald-400 transition">SPL Token Mint Analysis</Link></li>
              <li><Link href="/scanner/url" className="hover:text-emerald-400 transition">Phishing & Drainer URL Check</Link></li>
              <li><Link href="/dashboard" className="hover:text-emerald-400 transition">Security Overview Dashboard</Link></li>
            </ul>
          </div>

          {/* Threat Intelligence */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Intelligence & Consensus</h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li><Link href="/threats" className="hover:text-emerald-400 transition">Community Threat Feed</Link></li>
              <li><Link href="/reports" className="hover:text-emerald-400 transition">Submit On-Chain Report</Link></li>
              <li><Link href="/history" className="hover:text-emerald-400 transition">Audit Scan History</Link></li>
              <li><Link href="/settings" className="hover:text-emerald-400 transition">RPC & API Node Settings</Link></li>
            </ul>
          </div>

          {/* Hackathon Specs */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Solana Hackathon MVP</h4>
            <div className="rounded-lg bg-slate-900/80 p-3 border border-slate-800 text-xs text-slate-400 space-y-1.5">
              <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
                <Lock className="w-3.5 h-3.5" /> Zero Private Key Exposure
              </div>
              <div className="flex items-center gap-1.5 text-sky-400 font-medium">
                <Cpu className="w-3.5 h-3.5" /> Gemini AI Analyst
              </div>
              <div className="text-[11px] text-slate-500 pt-1">
                Verifiable cryptographic threat proofs registered on Solana Devnet Memo standard.
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 Solana Sentinel. Built for Solana Hackathon. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="https://solana.com" target="_blank" rel="noreferrer" className="hover:text-emerald-400 transition flex items-center gap-1">
              Solana Devnet <ExternalLink className="w-3 h-3" />
            </a>
            <a href="https://phantom.app" target="_blank" rel="noreferrer" className="hover:text-emerald-400 transition flex items-center gap-1">
              Phantom Wallet <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
