import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { ThreatReport } from '../types/security';

// In-memory threat report store for robust zero-config and hackathon demonstration
// Will seamlessly sync to Supabase if environment variables are provided
const inMemoryReports: ThreatReport[] = [
  {
    id: 'rep-001',
    reporterWallet: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
    target: 'phantom-airdrop-claim.com',
    threatType: 'url',
    category: 'phishing',
    description: 'Fake Phantom airdrop landing page designed to trick users into signing an SetAuthority instruction to drain all SOL and tokens.',
    evidence: 'Redirects to a wallet approval popup requesting unlimited token delegation permissions.',
    status: 'verified',
    transactionSignature: '5wHub9Q1ZJ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sP',
    reportHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    explorerUrl: 'https://explorer.solana.com/tx/5wHub9Q1ZJ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sP?cluster=devnet',
  },
  {
    id: 'rep-002',
    reporterWallet: '9yPQtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsX',
    target: 'Hack3r1111111111111111111111111111111111111',
    threatType: 'wallet',
    category: 'drainer',
    description: 'Active automated sweeper wallet. Rapidly collects funds from compromised user wallets and routes through unverified mixers.',
    evidence: 'Multiple community victims reported funds automatically forwarded to this address within 10 seconds of deposit.',
    status: 'community_reported',
    transactionSignature: '4zKab8Q1ZJ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sP',
    reportHash: 'a7c0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b899',
    createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
    explorerUrl: 'https://explorer.solana.com/tx/4zKab8Q1ZJ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sP?cluster=devnet',
  },
  {
    id: 'rep-003',
    reporterWallet: '3mJKtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsB',
    target: 'Scam111111111111111111111111111111111111111',
    threatType: 'token',
    category: 'honeypot',
    description: 'Impersonates popular stablecoin with active freeze authority. Once purchased on AMM, token authority freezes recipient token account.',
    evidence: 'FreezeAuthority is active and has already frozen 14 victim accounts on-chain.',
    status: 'verified',
    transactionSignature: '2xNab7Q1ZJ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sP',
    reportHash: 'b5c0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b877',
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
    explorerUrl: 'https://explorer.solana.com/tx/2xNab7Q1ZJ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sPZqQZ5X1sP?cluster=devnet',
  },
];

export class ThreatReportService {
  private static _client: SupabaseClient | null = null;

  /**
   * Returns a singleton Supabase client.
   * Supports both the modern sb_publishable_ key format and the legacy anon key.
   * Never throws — returns null if credentials are absent.
   */
  private static getSupabase(): SupabaseClient | null {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    // Prefer service-role key server-side; fall back to anon/publishable key
    const key =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) return null;

    if (!this._client) {
      this._client = createClient(url, key, {
        auth: {
          // Disable session persistence to keep this purely server-side
          persistSession: false,
          autoRefreshToken: false,
        },
      });
    }
    return this._client;
  }

  public static async getAllReports(): Promise<ThreatReport[]> {
    const supabase = this.getSupabase();
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('threat_reports')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          // PGRST205 = table does not exist yet — surface a helpful log, don't crash
          if (error.code === 'PGRST205') {
            console.warn(
              '[Supabase] threat_reports table not found. Run the SQL schema in your Supabase SQL Editor. Using in-memory fallback.'
            );
          } else {
            console.warn('[Supabase] getAllReports error:', error.message);
          }
        } else if (data && data.length > 0) {
          return data.map((d) => ({
            id: d.id,
            reporterWallet: d.reporter_wallet,
            target: d.target,
            threatType: d.threat_type as ThreatReport['threatType'],
            category: d.category as ThreatReport['category'],
            description: d.description,
            evidence: d.evidence,
            status: d.status as ThreatReport['status'],
            transactionSignature: d.transaction_signature ?? undefined,
            reportHash: d.report_hash,
            createdAt: d.created_at,
            explorerUrl: d.transaction_signature
              ? `https://explorer.solana.com/tx/${d.transaction_signature}?cluster=devnet`
              : undefined,
          }));
        }
      } catch (err: any) {
        console.warn('[Supabase] fetch exception, using in-memory store:', err?.message);
      }
    }
    return [...inMemoryReports];
  }

  public static async createReport(
    report: Omit<ThreatReport, 'id' | 'createdAt'>
  ): Promise<ThreatReport> {
    const newReport: ThreatReport = {
      ...report,
      id: `rep-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      explorerUrl: report.transactionSignature
        ? `https://explorer.solana.com/tx/${report.transactionSignature}?cluster=devnet`
        : undefined,
    };

    // Always keep in-memory store in sync (useful when Supabase is offline)
    inMemoryReports.unshift(newReport);

    const supabase = this.getSupabase();
    if (supabase) {
      try {
        const { error } = await supabase.from('threat_reports').insert([
          {
            id: newReport.id,
            reporter_wallet: newReport.reporterWallet ?? null,
            target: newReport.target,
            threat_type: newReport.threatType,
            category: newReport.category,
            description: newReport.description,
            evidence: newReport.evidence,
            status: newReport.status,
            transaction_signature: newReport.transactionSignature ?? null,
            report_hash: newReport.reportHash,
            // created_at is set by DEFAULT NOW() in the schema
          },
        ]);

        if (error) {
          if (error.code === 'PGRST205') {
            console.warn('[Supabase] threat_reports table missing — stored in-memory only.');
          } else {
            console.warn('[Supabase] insert error:', error.message);
          }
        }
      } catch (err: any) {
        console.warn('[Supabase] insert exception:', err?.message);
      }
    }

    return newReport;
  }
}
