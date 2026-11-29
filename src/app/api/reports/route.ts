import { NextRequest, NextResponse } from 'next/server';
import { ThreatReportService } from '@/lib/threatReportService';
import { SolanaReporter } from '@/lib/solanaReporter';

export async function GET() {
  try {
    const reports = await ThreatReportService.getAllReports();
    return NextResponse.json({ reports });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { target, threatType, category, description, evidence, reporterWallet, transactionSignature } = body;

    if (!target || !threatType || !category || !description) {
      return NextResponse.json({ error: 'Missing required report fields.' }, { status: 400 });
    }

    const reportHash = SolanaReporter.calculateReportHash(target, category, description);

    const report = await ThreatReportService.createReport({
      target,
      threatType,
      category,
      description,
      evidence: evidence || 'Community user submission',
      reporterWallet: reporterWallet || undefined,
      status: transactionSignature ? 'verified' : 'community_reported',
      transactionSignature: transactionSignature || undefined,
      reportHash,
    });

    return NextResponse.json({ report });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
