export type RiskLevel = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL' | 'UNKNOWN';

export type Severity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | 'INFO';

export interface Finding {
  ruleId: string;
  ruleName: string;
  severity: Severity;
  scoreImpact: number;
  description: string;
  evidence: string;
  confidence: number; // 0 - 100%
  recommendedAction: string;
  isConfirmedFact?: boolean;
}

export interface RiskAssessment {
  target: string;
  scanType: 'wallet' | 'token' | 'url';
  overallScore: number; // 0 - 100
  riskLevel: RiskLevel;
  findings: Finding[];
  summary: string;
  insufficientData?: boolean;
  metadata?: Record<string, any>;
  timestamp: string;
}

export interface AIEvaluation {
  risk_level: RiskLevel;
  summary: string;
  findings: {
    title: string;
    severity: Severity;
    explanation: string;
    why_it_matters?: string;
    potential_consequences?: string;
  }[];
  recommendations: string[];
  beginner_friendly_summary: string;
}

export interface ThreatReport {
  id: string;
  reporterWallet?: string;
  target: string;
  threatType: 'wallet' | 'token' | 'url';
  category: 'phishing' | 'drainer' | 'honeypot' | 'rugpull' | 'impersonation' | 'malicious_contract' | 'suspicious_activity';
  description: string;
  evidence: string;
  status: 'unverified' | 'community_reported' | 'verified';
  transactionSignature?: string;
  reportHash: string;
  createdAt: string;
  explorerUrl?: string;
}
