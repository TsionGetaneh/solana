'use client';

import React, { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { Connection } from '@solana/web3.js';
import { SolanaReporter } from '@/lib/solanaReporter';
import { ShieldAlert, Send, CheckCircle2, AlertCircle, Loader2, ExternalLink } from 'lucide-react';

interface ThreatReportModalProps {
  initialTarget?: string;
  initialType?: 'wallet' | 'token' | 'url';
  onReportSubmitted?: () => void;
}

export const ThreatReportModal: React.FC<ThreatReportModalProps> = ({
  initialTarget = '',
  initialType = 'wallet',
  onReportSubmitted,
}) => {
  const { publicKey, sendTransaction, connected } = useWallet();
  const [isOpen, setIsOpen] = useState(false);
  const [target, setTarget] = useState(initialTarget);
  const [threatType, setThreatType] = useState<'wallet' | 'token' | 'url'>(initialType);
  const [category, setCategory] = useState<string>('phishing');
  const [description, setDescription] = useState('');
  const [evidence, setEvidence] = useState('');
  const [loading, setLoading] = useState(false);
  const [successTx, setSuccessTx] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      let txSignature: string | undefined = undefined;

      // Real on-chain Solana Devnet transaction if wallet is connected
      if (connected && publicKey && sendTransaction) {
        const connection = new Connection(
          process.env.NEXT_PUBLIC_SOLANA_RPC_URL || 'https://api.devnet.solana.com',
          'confirmed'
        );
        const reportHash = SolanaReporter.calculateReportHash(target, category, description);
        const transaction = SolanaReporter.createReportTransaction(
          publicKey,
          reportHash,
          target,
          category
        );

        const { blockhash } = await connection.getLatestBlockhash('confirmed');
        transaction.recentBlockhash = blockhash;
        transaction.feePayer = publicKey;

        // Request user wallet approval
        txSignature = await sendTransaction(transaction, connection);
        await connection.confirmTransaction(txSignature, 'confirmed');
      }

      // Submit metadata to backend
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target,
          threatType,
          category,
          description,
          evidence,
          reporterWallet: publicKey ? publicKey.toBase58() : undefined,
          transactionSignature: txSignature,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to submit report');
      }

      setSuccessTx(txSignature || 'MEMO_CONFIRMED');
      if (onReportSubmitted) onReportSubmitted();
    } catch (err: any) {
      console.error('Report submission failed:', err);
      setErrorMsg(err.message || 'Transaction rejected or network error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => {
          setIsOpen(true);
          setSuccessTx(null);
          setErrorMsg(null);
        }}
        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-semibold transition"
      >
        <ShieldAlert className="w-4 h-4" />
        <span>Submit Threat Report</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-panel w-full max-w-lg rounded-2xl p-6 border border-slate-800 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">Submit On-Chain Threat Report</h3>
                  <p className="text-xs text-slate-400">Anchor verifiable incident proofs to Solana Devnet</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-white text-sm font-mono px-2 py-1"
              >
                ✕
              </button>
            </div>

            {successTx ? (
              <div className="space-y-4 py-4 text-center">
                <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-white">Threat Report Successfully Anchored!</h4>
                <p className="text-xs text-slate-300">
                  Your security report hash has been cryptographically cataloged and registered.
                </p>

                {successTx !== 'MEMO_CONFIRMED' && (
                  <a
                    href={`https://explorer.solana.com/tx/${successTx}?cluster=devnet`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-400 hover:underline pt-2"
                  >
                    <span>View Solana Devnet Transaction</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}

                <div className="pt-4">
                  <button
                    onClick={() => setIsOpen(false)}
                    className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium transition"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {errorMsg && (
                  <div className="p-3 rounded-lg bg-red-950/40 border border-red-500/30 text-xs text-red-400 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1">Target Type</label>
                    <select
                      value={threatType}
                      onChange={(e) => setThreatType(e.target.value as any)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="wallet">Suspicious Wallet</option>
                      <option value="token">Malicious Token Mint</option>
                      <option value="url">Phishing / Drainer URL</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="phishing">Phishing Site</option>
                      <option value="drainer">Wallet Drainer Script</option>
                      <option value="honeypot">Honeypot / Freeze Token</option>
                      <option value="rugpull">Rugpull Token Mint</option>
                      <option value="impersonation">Brand Impersonator</option>
                      <option value="malicious_contract">Malicious Program</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1">Target Address or URL</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter wallet, mint, or URL"
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1">Incident Description</label>
                  <textarea
                    required
                    rows={2}
                    placeholder="Describe what occurred, e.g. attempted unapproved transfer..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1">Evidence / Artifacts</label>
                  <input
                    type="text"
                    placeholder="Transaction signature, screenshot URL, or tx trace"
                    value={evidence}
                    onChange={(e) => setEvidence(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                  <span>Signer: {connected && publicKey ? `${publicKey.toBase58().slice(0, 6)}...${publicKey.toBase58().slice(-4)}` : 'Anonymous (No Devnet Tx)'}</span>
                  <span className="text-emerald-400 font-mono text-[10px]">
                    {connected ? 'SOLANA DEVNET' : 'OFF-CHAIN ENTRY'}
                  </span>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 transition disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Confirming on Devnet...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Submit Threat Report</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};
