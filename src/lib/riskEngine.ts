import { Finding, RiskAssessment, RiskLevel } from '../types/security';

export class RiskEngine {
  /**
   * Calculates overall risk score (0-100) and risk level deterministically
   * Risk Categories:
   * 0–24: LOW
   * 25–49: MODERATE
   * 50–74: HIGH
   * 75–100: CRITICAL
   */
  public static calculateAssessment(
    target: string,
    scanType: 'wallet' | 'token' | 'url',
    findings: Finding[],
    metadata: Record<string, any> = {},
    insufficientData: boolean = false
  ): RiskAssessment {
    if (insufficientData) {
      return {
        target,
        scanType,
        overallScore: 0,
        riskLevel: 'UNKNOWN',
        findings: [
          ...findings,
          {
            ruleId: 'INSUFFICIENT_DATA',
            ruleName: 'Insufficient Blockchain or Domain Data',
            severity: 'INFO',
            scoreImpact: 0,
            description: 'Unable to retrieve sufficient verifiable on-chain or network history for this target.',
            evidence: 'Account not found on-chain, transaction count is zero, or domain records are unreachable.',
            confidence: 90,
            recommendedAction: 'Proceed with extreme caution. Unestablished targets pose inherent risk.',
            isConfirmedFact: true,
          },
        ],
        summary: 'Target has insufficient historical data to safely classify as low risk.',
        insufficientData: true,
        metadata,
        timestamp: new Date().toISOString(),
      };
    }

    // Accumulate weighted score impacts
    let accumulatedScore = 0;
    findings.forEach((f) => {
      accumulatedScore += f.scoreImpact;
    });

    // Bound between 0 and 100
    const overallScore = Math.min(100, Math.max(0, Math.round(accumulatedScore)));

    let riskLevel: RiskLevel = 'LOW';
    if (overallScore >= 75) {
      riskLevel = 'CRITICAL';
    } else if (overallScore >= 50) {
      riskLevel = 'HIGH';
    } else if (overallScore >= 25) {
      riskLevel = 'MODERATE';
    } else {
      riskLevel = 'LOW';
    }

    let summary = `Security analysis identified ${findings.length} parameter(s) resulting in a ${riskLevel} risk rating (${overallScore}/100).`;
    if (riskLevel === 'CRITICAL') {
      summary = `CRITICAL ALERT: Target exhibits high-confidence characteristics of malicious activity or total drain risk.`;
    } else if (riskLevel === 'HIGH') {
      summary = `HIGH RISK: Critical vulnerabilities or high-risk authorities detected. Interactions could lead to asset loss.`;
    } else if (riskLevel === 'MODERATE') {
      summary = `MODERATE RISK: Noticeable security indicators or elevated permissions found. Exercise caution.`;
    } else if (riskLevel === 'LOW') {
      summary = `LOW RISK: Target adheres to standard operational patterns with no active threat indicators.`;
    }

    return {
      target,
      scanType,
      overallScore,
      riskLevel,
      findings,
      summary,
      insufficientData: false,
      metadata,
      timestamp: new Date().toISOString(),
    };
  }
}
