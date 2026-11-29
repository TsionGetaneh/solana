'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { FindingsList } from '@/components/FindingsList';
import { ThreatReportModal } from '@/components/ThreatReportModal';
import { ShieldCheck, Loader2 } from 'lucide-react';

export default function ScanResultDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    // Default simulated scan load based on id or sample
    const timer = setTimeout(() => {
      setData({
        assessment: {
          target: id || '11111111111111111111111111111111',
          scanType: 'wallet',
          overallScore: 5,
          riskLevel: 'LOW',
          findings: [
            {
              ruleId: 'EXECUTABLE_PROGRAM',
              ruleName: 'Executable On-Chain Program (Contract)',
              severity: 'INFO',
              scoreImpact: 5,
              description: 'This address is an executable smart contract program, not a standard user wallet.',
              evidence: 'Program owner: BPFLoader2111111111111111111111111111111111',
              confidence: 100,
              recommendedAction: 'Verify program audit and source code deployment before interacting.',
              isConfirmedFact: true,
            },
          ],
          summary: 'Security analysis identified 1 parameter(s) resulting in a LOW risk rating (5/100).',
          timestamp: new Date().toISOString(),
        },
        aiExplanation: {
          risk_level: 'LOW',
          summary: 'The scanned entity exhibits recognized core system parameters on Solana with standard low-risk behavior.',
          findings: [],
          recommendations: ['Maintain standard transaction inspection.'],
          beginner_friendly_summary: 'This address appears to be a normal blockchain account with no red flags.',
        },
      });
      setLoading(false);
    }, 600);

    return () => clearTimeout(timer);
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
        <p className="text-xs font-mono text-slate-400">Loading scan assessment...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto py-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Scan Result Details</h1>
        <ThreatReportModal
          initialTarget={data.assessment.target}
          initialType={data.assessment.scanType}
        />
      </div>
      <FindingsList
        assessment={data.assessment}
        aiExplanation={data.aiExplanation}
      />
    </div>
  );
}
