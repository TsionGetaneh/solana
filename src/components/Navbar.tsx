'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Connection, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { ShieldAlert, ShieldCheck, Activity, Globe, Coins, AlertTriangle, FileText, Settings, History } from 'lucide-react';

export const Navbar = () => {
  const pathname = usePathname();
  const { publicKey, connected } = useWallet();
  const [balance, setBalance] = useState<number | null>(null);

  useEffect(() => {
    let isMounted = true;
    if (connected && publicKey) {
      const conn = new Connection(process.env.NEXT_PUBLIC_SOLANA_RPC_URL || 'https://api.devnet.solana.com', 'confirmed');
      conn.getBalance(publicKey)
        .then((bal) => {
          if (isMounted) setBalance(bal / LAMPORTS_PER_SOL);
        })
        .catch(() => {
          if (isMounted) setBalance(null);
        });
    } else {
      setBalance(null);
    }
    return () => {
      isMounted = false;
    };
  }, [connected, publicKey]);

  const navLinks = [
    { name: 'Dashboard', href: '/dashboard', icon: Activity },
    { name: 'Wallet Scanner', href: '/scanner/wallet', icon: ShieldCheck },
    { name: 'Token Scanner', href: '/scanner/token', icon: Coins },
    { name: 'Phishing Scanner', href: '/scanner/url', icon: Globe },
    { name: 'Threat Intel', href: '/threats', icon: AlertTriangle },
    { name: 'Community Reports', href: '/reports', icon: FileText },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-800/80 bg-[#050811]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-sky-500 flex items-center justify-center p-0.5 shadow-lg shadow-emerald-500/20 group-hover:shadow-emerald-500/40 transition">
            <div className="w-full h-full bg-[#050811] rounded-[10px] flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-lg tracking-wider text-white">SOLANA</span>
              <span className="font-bold text-lg tracking-wider text-emerald-400">SENTINEL</span>
            </div>
            <div className="text-[10px] uppercase font-mono tracking-widest text-slate-400 -mt-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              DEVNET GUARDIAN
            </div>
          </div>
        </Link>

        {/* Navigation items */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition ${
                  active
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Right side: Balance badge + Wallet Button */}
        <div className="flex items-center gap-3">
          {connected && balance !== null && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono">
              <span className="text-slate-400">DEVNET:</span>
              <span className="text-emerald-400 font-semibold">{balance.toFixed(3)} SOL</span>
            </div>
          )}
          <WalletMultiButton />
        </div>
      </div>
    </header>
  );
};
