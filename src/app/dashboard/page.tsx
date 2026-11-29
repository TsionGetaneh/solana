'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useWallet } from '@solana/wallet-adapter-react';
import { Connection, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { ThreatReportModal } from '@/components/ThreatReportModal';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Coins,
  Globe,
  Activity,
  ArrowRight,
  TrendingUp,
  FileText,
  Lock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';

export default function DashboardPage() {
  const { publicKey, connected } = useWallet();
  const [balance, setBalance] = useState<number | null>(null);
  const [reports, setReports] = useState<any[]>([]);

  useEffect(() => {
    let isMounted = true;
    if (connected && publicKey) {
      const conn = new Connection(
        process.env.NEXT_PUBLIC_SOLANA_RPC_URL || 'https://api.devnet.solana.com',
        'confirmed'
      );
      conn.getBalance(publicKey)
        .then((b) => {
          if (isMounted) setBalance(b / LAMPORTS_PER_SOL);
        })
        .catch(() => {
          if (isMounted) setBalance(null);
        });
    }

    fetch('/api/reports')
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && data.reports) setReports(data.reports);
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [connected, publicKey]);

  // Risk distribution data for charts
  const riskDistributionData = [
    { name: 'Low Risk', value: 45, color: '#10b981' },
    { name: 'Moderate', value: 25, color: '#f59e0b' },
    { name: 'High Risk', value: 18, color: '#f97316' },
    { name: 'Critical', value: 12, color: '#ef4444' },
  ];

  const activityData = [
    { day: 'Mon', scans: 14 },
    { day: 'Tue', scans: 22 },
    { day: 'Wed', scans: 19 },
    { day: 'Thu', scans: 31 },
    { day: 'Fri', scans: 28 },
    { day: 'Sat', scans: 42 },
    { day: 'Sun', scans: 35 },
  ];

  return (
    <div className="space-y-8 py-4">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-1">
            CYBERSECURITY COMMAND CENTER
          </div>
          <h1 className="text-3xl font-extrabold text-white">Security Intelligence Dashboard</h1>
        </div>
        <div className="flex items-center gap-3">
          <ThreatReportModal onReportSubmitted={() => {
            fetch('/api/reports').then(r => r.json()).then(d => d.reports && setReports(d.reports));
          }} />
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>CONNECTED WALLET</span>
            <Lock className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-lg font-mono font-bold text-white truncate">
            {connected && publicKey ? (
              `${publicKey.toBase58().slice(0, 6)}...${publicKey.toBase58().slice(-4)}`
            ) : (
              <span className="text-slate-500 font-sans text-sm">Not Connected</span>
            )}
          </div>
          <div className="text-xs text-slate-400">
            {balance !== null ? (
              <span className="text-emerald-400 font-mono">{balance.toFixed(4)} SOL (Devnet)</span>
            ) : (
              'Connect Phantom to audit'
            )}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>COMMUNITY THREATS</span>
            <ShieldAlert className="w-4 h-4 text-red-400" />
          </div>
          <div className="text-2xl font-bold text-white">
            {reports.length}
          </div>
          <div className="text-xs text-emerald-400 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Anchored to Solana Devnet</span>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>ACTIVE RADAR RULES</span>
            <Activity className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-bold text-white">18 Heuristics</div>
          <div className="text-xs text-slate-400">
            Mint, Freeze, Burst & Homographs
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>AI ANALYST STATUS</span>
            <ShieldCheck className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-purple-400">Operational</div>
          <div className="text-xs text-slate-400">
            Gemini Reasoning Engine Active
          </div>
        </div>
      </div>

      {/* Visual Data Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Distribution */}
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-base">Ecosystem Risk Classification</h3>
            <span className="text-xs font-mono text-slate-500">Global Scan Aggregate</span>
          </div>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskDistributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {riskDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#090e1a', borderColor: '#1e293b', borderRadius: '8px', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-xs">
            {riskDistributionData.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                <span className="text-slate-400">{item.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Weekly Scan Volume */}
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-base">Daily Threat Ingestion Volume</h3>
            <span className="text-xs font-mono text-slate-500">Last 7 Days</span>
          </div>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityData}>
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#090e1a', borderColor: '#1e293b', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="scans" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="text-xs text-slate-400 text-center">
            Continuous background telemetry monitoring Solana network interaction volume
          </div>
        </div>
      </div>

      {/* Quick Launchpad & Recent Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Launchpad Column */}
        <div className="glass-panel rounded-2xl p-6 space-y-4 lg:col-span-1">
          <h3 className="font-bold text-white text-base">Security Launchpad</h3>
          <div className="space-y-3">
            <Link
              href="/scanner/wallet"
              className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/80 hover:bg-slate-800/80 border border-slate-800 transition group"
            >
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <div>
                  <div className="text-xs font-bold text-white">Wallet Scanner</div>
                  <div className="text-[11px] text-slate-400">Audit counterparty wallets</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition" />
            </Link>

            <Link
              href="/scanner/token"
              className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/80 hover:bg-slate-800/80 border border-slate-800 transition group"
            >
              <div className="flex items-center gap-3">
                <Coins className="w-5 h-5 text-sky-400" />
                <div>
                  <div className="text-xs font-bold text-white">Token Mint Auditor</div>
                  <div className="text-[11px] text-slate-400">Detect freeze & mint powers</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-sky-400 transition" />
            </Link>

            <Link
              href="/scanner/url"
              className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/80 hover:bg-slate-800/80 border border-slate-800 transition group"
            >
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-purple-400" />
                <div>
                  <div className="text-xs font-bold text-white">Phishing Radar</div>
                  <div className="text-[11px] text-slate-400">Inspect suspicious dApp URLs</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 transition" />
            </Link>
          </div>
        </div>

        {/* Live Threat Feed Column */}
        <div className="glass-panel rounded-2xl p-6 space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-base">Latest Solana Threat Registry</h3>
            <Link href="/threats" className="text-xs text-emerald-400 hover:underline flex items-center gap-1 font-mono">
              <span>View All Threats</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {reports.slice(0, 3).map((rep) => (
              <div key={rep.id} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-red-500/20 text-red-400 text-[10px] font-mono font-bold uppercase border border-red-500/30">
                      {rep.category}
                    </span>
                    <span className="text-xs font-mono font-bold text-white truncate max-w-xs">
                      {rep.target}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-1">{rep.description}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-[11px] font-mono text-slate-500">
                    {new Date(rep.createdAt).toLocaleDateString()}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {rep.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
