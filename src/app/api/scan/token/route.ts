import { NextRequest, NextResponse } from 'next/server';
import { TokenScannerService } from '@/lib/tokenScanner';
import { AISecurityAnalyst } from '@/lib/aiAnalyst';
import { ScanHistoryService } from '@/lib/scanHistoryService';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { mint, walletAddress } = body;

    if (!mint || typeof mint !== 'string') {
      return NextResponse.json({ error: 'Token mint address is required.' }, { status: 400 });
    }

    const assessment = await TokenScannerService.scanToken(mint.trim());
    const aiExplanation = await AISecurityAnalyst.analyzeFindings(assessment);

    ScanHistoryService.saveScan(assessment, aiExplanation, walletAddress).catch(() => {});

    return NextResponse.json({ assessment, aiExplanation });
  } catch (error: any) {
    console.error('Token scan error:', error);
    return NextResponse.json(
      { error: error.message || 'An error occurred during token scan.' },
      { status: 400 }
    );
  }
}
