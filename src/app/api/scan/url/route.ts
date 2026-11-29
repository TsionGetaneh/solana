import { NextRequest, NextResponse } from 'next/server';
import { PhishingScannerService } from '@/lib/phishingScanner';
import { AISecurityAnalyst } from '@/lib/aiAnalyst';
import { ScanHistoryService } from '@/lib/scanHistoryService';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { url, walletAddress } = body;

    if (!url || typeof url !== 'string') {
      return NextResponse.json({ error: 'Website URL is required.' }, { status: 400 });
    }

    const assessment = await PhishingScannerService.scanUrl(url.trim());
    const aiExplanation = await AISecurityAnalyst.analyzeFindings(assessment);

    ScanHistoryService.saveScan(assessment, aiExplanation, walletAddress).catch(() => {});

    return NextResponse.json({ assessment, aiExplanation });
  } catch (error: any) {
    console.error('Phishing URL scan error:', error);
    return NextResponse.json(
      { error: error.message || 'An error occurred during URL security scan.' },
      { status: 400 }
    );
  }
}
