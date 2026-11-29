import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { RiskAssessment } from '../types/security';

export interface ScanRecord {
  id: string;
  walletAddress?: string;
  scanType: 'wallet' | 'token' | 'url';
  target: string;
  riskScore: number;
  riskLevel: string;
  findings: any[];
  aiExplanation?: any;
  createdAt: string;
}

// In-memory fallback scan history
const inMemoryScans: ScanRecord[] = [];

export class ScanHistoryService {
  private static _client: SupabaseClient | null = null;

  private static getSupabase(): SupabaseClient | null {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) return null;

    if (!this._client) {
      this._client = createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
    }
    return this._client;
  }

  public static async saveScan(
    assessment: RiskAssessment,
    aiExplanation: any,
    walletAddress?: string
  ): Promise<ScanRecord> {
    const record: ScanRecord = {
      id: `scan-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      walletAddress: walletAddress ?? undefined,
      scanType: assessment.scanType,
      target: assessment.target,
      riskScore: assessment.overallScore,
      riskLevel: assessment.riskLevel,
      findings: assessment.findings,
      aiExplanation,
      createdAt: new Date().toISOString(),
    };

    inMemoryScans.unshift(record);

    const supabase = this.getSupabase();
    if (supabase) {
      try {
        const { error } = await supabase.from('scans').insert([
          {
            id: record.id,
            wallet_address: record.walletAddress ?? null,
            scan_type: record.scanType,
            target: record.target,
            risk_score: record.riskScore,
            risk_level: record.riskLevel,
            findings: record.findings,
            ai_explanation: record.aiExplanation ?? null,
            // created_at is DEFAULT NOW()
          },
        ]);

        if (error) {
          if (error.code === 'PGRST205') {
            console.warn('[Supabase] scans table missing — stored in-memory only.');
          } else {
            console.warn('[Supabase] scan insert error:', error.message);
          }
        }
      } catch (err: any) {
        console.warn('[Supabase] scan insert exception:', err?.message);
      }
    }

    return record;
  }

  public static async getRecentScans(walletAddress?: string): Promise<ScanRecord[]> {
    const supabase = this.getSupabase();
    if (supabase) {
      try {
        let query = supabase
          .from('scans')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50);

        if (walletAddress) {
          query = query.eq('wallet_address', walletAddress);
        }

        const { data, error } = await query;

        if (error) {
          if (error.code !== 'PGRST205') {
            console.warn('[Supabase] getRecentScans error:', error.message);
          }
        } else if (data && data.length > 0) {
          return data.map((d) => ({
            id: d.id,
            walletAddress: d.wallet_address ?? undefined,
            scanType: d.scan_type,
            target: d.target,
            riskScore: d.risk_score,
            riskLevel: d.risk_level,
            findings: d.findings ?? [],
            aiExplanation: d.ai_explanation ?? undefined,
            createdAt: d.created_at,
          }));
        }
      } catch (err: any) {
        console.warn('[Supabase] getRecentScans exception:', err?.message);
      }
    }

    return walletAddress
      ? inMemoryScans.filter((s) => s.walletAddress === walletAddress)
      : [...inMemoryScans];
  }
}
