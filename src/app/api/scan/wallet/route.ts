import { NextRequest, NextResponse } from 'next/server';
import { WalletScannerService } from '@/lib/walletScanner';
import { AISecurityAnalyst } from '@/lib/aiAnalyst';
import { ScanHistoryService } from '@/lib/scanHistoryService';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { address, walletAddress } = body;

    if (!address || typeof address !== 'string') {
      return NextResponse.json({ error: 'Wallet address is required.' }, { status: 400 });
    }

    const assessment = await WalletScannerService.scanWallet(address.trim());
    const aiExplanation = await AISecurityAnalyst.analyzeFindings(assessment);

    // Persist to Supabase (non-blocking — failure does not break the response)
    ScanHistoryService.saveScan(assessment, aiExplanation, walletAddress).catch(() => {});

    return NextResponse.json({ assessment, aiExplanation });
  } catch (error: any) {
    console.error('Wallet scan error:', error);
    return NextResponse.json(
      { error: error.message || 'An error occurred during wallet scan.' },
      { status: 400 }
    );
  }
}
