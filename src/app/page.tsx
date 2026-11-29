'use client';

import React from 'react';
import Link from 'next/link';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import {
  ShieldAlert,
  ShieldCheck,
  Zap,
  Globe,
  Coins,
  Cpu,
  Lock,
  ArrowRight,
  Database,
  Activity,
  CheckCircle2,
} from 'lucide-react';

export default function LandingPage() {
  const { connected } = useWallet();

  return (
    <div className="space-y-24 py-6">
      {/* Hero Section */}
      <section className="relative pt-12 pb-16 text-center space-y-8 overflow-hidden">
        {/* Glow ambient background lights */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-emerald-500/10 blur-[130px] -z-10 rounded-full pointer-events-none"></div>
        <div className="absolute top-1/3 left-1/3 w-[300px] h-[250px] bg-purple-500/10 blur-[120px] -z-10 rounded-full pointer-events-none"></div>

        {/* Live Devnet Status Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-emerald-500/30 text-xs font-mono text-emerald-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <span>LIVE ON SOLANA DEVNET • AI HEURISTIC SECURITY</span>
        </div>

        {/* Main Headings */}
        <div className="space-y-4 max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight">
            Your First Line of Defense in{' '}
            <span className="gradient-text-green">Web3 Security</span>
          </h1>
          <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto font-light leading-relaxed">
            "Your Wallet. Your Assets. Your Security."
            <br />
            <span className="text-slate-400 text-base">
              Detect wallet drainers, rogue token mint authorities, and malicious phishing dApps before signing irreversible transactions.
            </span>
          </p>
        </div>

        {/* Action CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <Link
            href="/scanner/wallet"
            className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/25 transition group"
          >
            <span>Start Scanning Now</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </Link>

          <Link
            href="/dashboard"
            className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm border border-slate-800 transition"
          >
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>Explore Dashboard</span>
          </Link>
        </div>

        {/* Dashboard Preview Mockup */}
        <div className="pt-10 max-w-5xl mx-auto">
          <div className="rounded-2xl glass-panel-glow p-2 sm:p-4 shadow-2xl">
            <div className="rounded-xl bg-[#090e1a] border border-slate-800 p-6 space-y-6 text-left">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                  <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                  <span className="text-xs font-mono text-slate-400 pl-2">SOLANA SENTINEL // CYBERSECURITY ENGINE v1.0</span>
                </div>
                <div className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5" />
                  <span>GEMINI-1.5 AI REASONING ACTIVE</span>
                </div>
              </div>

              {/* Sample Preview Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-lg bg-slate-900/80 p-4 border border-slate-800">
                  <div className="text-xs font-mono text-slate-400 mb-1">SCANNER ENGINE</div>
                  <div className="text-base font-bold text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Real-time RPC Heuristics</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-2">Zero private key exposure. 100% read-only blockchain inspection.</p>
                </div>

                <div className="rounded-lg bg-slate-900/80 p-4 border border-slate-800">
                  <div className="text-xs font-mono text-slate-400 mb-1">THREAT CONSENSUS</div>
                  <div className="text-base font-bold text-white flex items-center gap-2">
                    <Database className="w-4 h-4 text-sky-400" />
                    <span>Solana Devnet Memo</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-2">Immutable report hashes anchored with cryptographic consensus.</p>
                </div>

                <div className="rounded-lg bg-slate-900/80 p-4 border border-slate-800">
                  <div className="text-xs font-mono text-slate-400 mb-1">PHISHING RADAR</div>
                  <div className="text-base font-bold text-white flex items-center gap-2">
                    <Globe className="w-4 h-4 text-purple-400" />
                    <span>Punycode & Homographs</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-2">Instantly flags lookalike domains spoofing Phantom or Jupiter.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Section */}
      <section className="space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-extrabold text-white">Full-Spectrum Web3 Defense</h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">
            Comprehensive protection designed to interpret on-chain parameters and explain risks in plain, actionable language.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="glass-panel rounded-2xl p-6 space-y-4 hover:border-emerald-500/40 transition">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Wallet Risk Detection</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Analyzes wallet creation dates, burst transaction velocities, high failure rates, and indexed drainer associations directly over Solana RPC.
            </p>
            <Link href="/scanner/wallet" className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-semibold hover:underline">
              <span>Scan a Wallet Address</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 2 */}
          <div className="glass-panel rounded-2xl p-6 space-y-4 hover:border-sky-500/40 transition">
            <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center">
              <Coins className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Token Mint Analysis</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Decodes SPL mint accounts to reveal active mint authorities (inflation risk), freeze authorities (honeypot lock risk), and top holder concentration.
            </p>
            <Link href="/scanner/token" className="inline-flex items-center gap-1.5 text-xs text-sky-400 font-semibold hover:underline">
              <span>Analyze Token Mint</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 3 */}
          <div className="glass-panel rounded-2xl p-6 space-y-4 hover:border-purple-500/40 transition">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
              <Globe className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Phishing & Drainer URL Check</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Safe heuristic URL parsing detects internationalized punycode homographs, unauthorized brand keywords, raw IP hosts, and known malicious drainer portals.
            </p>
            <Link href="/scanner/url" className="inline-flex items-center gap-1.5 text-xs text-purple-400 font-semibold hover:underline">
              <span>Test Web3 URL</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="glass-panel rounded-3xl p-8 sm:p-12 space-y-10">
        <div className="text-center space-y-3">
          <div className="text-xs font-mono uppercase tracking-widest text-emerald-400">Step-by-Step Architecture</div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">How Solana Sentinel Protects You</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-mono font-bold flex items-center justify-center text-sm">
              01
            </div>
            <h4 className="font-bold text-white text-base">Connect or Enter</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Connect your Phantom wallet or paste any Solana public key, mint address, or suspicious website URL.
            </p>
          </div>

          <div className="space-y-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-mono font-bold flex items-center justify-center text-sm">
              02
            </div>
            <h4 className="font-bold text-white text-base">Run Security Scan</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              The engine queries Solana Devnet RPC and extracts confirmed blockchain state, balances, authorities, and signatures.
            </p>
          </div>

          <div className="space-y-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-mono font-bold flex items-center justify-center text-sm">
              03
            </div>
            <h4 className="font-bold text-white text-base">AI Risk Assessment</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Deterministic scoring calculates 0–100 risk levels while Gemini AI translates technical anomalies into plain human terms.
            </p>
          </div>

          <div className="space-y-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-mono font-bold flex items-center justify-center text-sm">
              04
            </div>
            <h4 className="font-bold text-white text-base">Anchor On-Chain</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Submit verifiable incident reports anchored directly into Solana Devnet via verifiable memo transactions.
            </p>
          </div>
        </div>
      </section>

      {/* Technology Highlight */}
      <section className="text-center space-y-6 pt-4">
        <div className="text-xs font-mono uppercase tracking-widest text-slate-500">
          POWERED BY INDUSTRY-STANDARD ARCHITECTURE
        </div>
        <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-16 text-slate-400 text-sm font-semibold">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-emerald-400" />
            <span>Solana Devnet RPC</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-purple-400" />
            <span>Phantom Wallet Standard</span>
          </div>
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-sky-400" />
            <span>Google Gemini AI</span>
          </div>
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-emerald-400" />
            <span>Supabase Database</span>
          </div>
        </div>
      </section>
    </div>
  );
}
