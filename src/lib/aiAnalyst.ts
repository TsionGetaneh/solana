import { GoogleGenerativeAI } from '@google/generative-ai';
import { AIEvaluation, Finding, RiskAssessment } from '../types/security';

export class AISecurityAnalyst {
  private static client: GoogleGenerativeAI | null = null;

  private static getClient(): GoogleGenerativeAI | null {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    if (!this.client) {
      this.client = new GoogleGenerativeAI(apiKey);
    }
    return this.client;
  }

  public static async analyzeFindings(assessment: RiskAssessment): Promise<AIEvaluation> {
    const gemini = this.getClient();

    if (!gemini) {
      return this.generateDeterministicExplanation(assessment);
    }

    try {
      const model = gemini.getGenerativeModel({
        model: 'gemini-1.5-flash',
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });

      const prompt = `
You are the Solana Sentinel AI Security Analyst, an expert Web3 and blockchain cybersecurity analyst.
Analyze the following verified scanner findings and interpret them accurately.
IMPORTANT:
1. Do NOT invent blockchain evidence or fabricated facts.
2. Stick strictly to interpreting the scanner findings and risk score provided.
3. Keep the risk_level equal to: "${assessment.riskLevel}".

Scanner Data:
- Target: ${assessment.target}
- Scan Type: ${assessment.scanType}
- Calculated Risk Score: ${assessment.overallScore}/100
- Risk Level: ${assessment.riskLevel}
- Insufficient Data Flag: ${assessment.insufficientData ? 'true' : 'false'}
- Raw Findings:
${JSON.stringify(assessment.findings, null, 2)}
- Technical Metadata:
${JSON.stringify(assessment.metadata || {}, null, 2)}

Respond ONLY with valid JSON matching this schema:
{
  "risk_level": "${assessment.riskLevel}",
  "summary": "Clear, professional executive summary of the risk state.",
  "findings": [
    {
      "title": "Finding Title",
      "severity": "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
      "explanation": "Clear explanation of what was found.",
      "why_it_matters": "Why this matters to the user's asset safety.",
      "potential_consequences": "What could happen if the user signs or interacts."
    }
  ],
  "recommendations": [
    "Actionable step 1",
    "Actionable step 2"
  ],
  "beginner_friendly_summary": "A 2-sentence simple explanation for someone new to crypto."
}
`;

      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const parsed = JSON.parse(text) as AIEvaluation;
      return parsed;
    } catch (error) {
      console.warn('Gemini API request failed or not reachable, using deterministic security fallback:', error);
      return this.generateDeterministicExplanation(assessment);
    }
  }

  /**
   * Deterministic explanation fallback if Gemini API key is missing or offline
   */
  public static generateDeterministicExplanation(assessment: RiskAssessment): AIEvaluation {
    const findingsExplanation = assessment.findings.map((f) => ({
      title: f.ruleName,
      severity: f.severity,
      explanation: f.description,
      why_it_matters: f.evidence,
      potential_consequences:
        f.severity === 'CRITICAL' || f.severity === 'HIGH'
          ? 'Interacting with or signing transactions from this entity could lead to total wallet balance drainage or unauthorized authority changes.'
          : 'May require ongoing observation or verification against trusted community directories.',
    }));

    const recommendations: string[] = [];
    if (assessment.riskLevel === 'CRITICAL' || assessment.riskLevel === 'HIGH') {
      recommendations.push('Do NOT approve any wallet signature requests from this entity.');
      recommendations.push('Revoke any open token delegations if you previously interacted.');
      recommendations.push('Report this entity to the community threat intelligence registry.');
    } else if (assessment.riskLevel === 'MODERATE') {
      recommendations.push('Verify contract or mint creator public keys on official project channels.');
      recommendations.push('Do not commit large SOL or token amounts without independent verification.');
    } else if (assessment.riskLevel === 'UNKNOWN') {
      recommendations.push('Wait for on-chain history and activity to establish credibility before trusting.');
      recommendations.push('Use a burner wallet with minimal SOL if interaction is strictly necessary.');
    } else {
      recommendations.push('Standard security vigilance: Always inspect transaction simulation previews in your wallet.');
    }

    return {
      risk_level: assessment.riskLevel,
      summary: assessment.summary,
      findings: findingsExplanation,
      recommendations,
      beginner_friendly_summary:
        assessment.riskLevel === 'CRITICAL' || assessment.riskLevel === 'HIGH'
          ? 'Warning: Our security engine identified dangerous indicators on this address. Avoid signing or sending any tokens to it.'
          : 'This address shows standard blockchain behavior and no immediate red flags were detected.',
    };
  }
}
