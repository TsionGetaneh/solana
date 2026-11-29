import { Finding, RiskAssessment } from '../types/security';
import { RiskEngine } from './riskEngine';

// Known reputable Web3 & Solana domains
const TRUSTED_DOMAINS = new Set([
  'solana.com',
  'phantom.app',
  'solflare.com',
  'raydium.io',
  'jup.ag',
  'orca.so',
  'magicEden.io',
  'helius.dev',
  'solscan.io',
  'solana.fm',
]);

// High-value Web3 brands often impersonated
const BRAND_KEYWORDS = [
  'phantom',
  'solflare',
  'raydium',
  'jupiter',
  'solana',
  'backpack',
  'magiceden',
  'birdeye',
  'pumpfun',
];

// Suspicious TLDs commonly used in phishing campaigns
const SUSPICIOUS_TLDS = new Set([
  'xyz',
  'top',
  'cfd',
  'gq',
  'ml',
  'ga',
  'cf',
  'work',
  'click',
  'link',
  'vip',
  'cam',
  'buzz',
  'rest',
]);

// Known flagged phishing domains
const KNOWN_PHISHING_DOMAINS = new Set([
  'phantom-airdrop-claim.com',
  'solana-foundation-rewards.xyz',
  'jup-claim-rewards.top',
  'phantom-app-wallet.com',
  'solflare-extension-auth.net',
  'raydium-swap-bonus.xyz',
]);

export class PhishingScannerService {
  public static async scanUrl(rawInputUrl: string): Promise<RiskAssessment> {
    let input = rawInputUrl.trim();
    if (!input.startsWith('http://') && !input.startsWith('https://')) {
      input = 'https://' + input;
    }

    let parsed: URL;
    try {
      parsed = new URL(input);
    } catch {
      throw new Error('Invalid URL format. Please provide a valid web address.');
    }

    const findings: Finding[] = [];
    const hostname = parsed.hostname.toLowerCase();
    const pathname = parsed.pathname;
    const protocol = parsed.protocol;

    // Rule 1: Check known phishing blacklist
    if (KNOWN_PHISHING_DOMAINS.has(hostname)) {
      findings.push({
        ruleId: 'BLACKLISTED_PHISHING_DOMAIN',
        ruleName: 'Confirmed Phishing / Malicious Domain',
        severity: 'CRITICAL',
        scoreImpact: 95,
        description: 'This domain matches an active phishing campaign or fake wallet authorization portal.',
        evidence: `Direct match against threat intelligence registry: ${hostname}`,
        confidence: 100,
        recommendedAction: 'Close this tab immediately. Do not connect your wallet or enter any private seed phrase.',
        isConfirmedFact: true,
      });
    }

    // Rule 2: Protocol check (HTTP vs HTTPS)
    if (protocol !== 'https:') {
      findings.push({
        ruleId: 'UNENCRYPTED_HTTP',
        ruleName: 'Insecure Cleartext Protocol (HTTP)',
        severity: 'HIGH',
        scoreImpact: 45,
        description: 'Website does not enforce TLS/HTTPS encryption. Traffic and signatures can be intercepted or manipulated in transit.',
        evidence: `Protocol used: ${protocol}`,
        confidence: 100,
        recommendedAction: 'Never connect a Web3 wallet or send credentials over plain HTTP.',
        isConfirmedFact: true,
      });
    } else {
      findings.push({
        ruleId: 'TLS_PRESENT_NOTE',
        ruleName: 'HTTPS Certificate Active (Security Clarification)',
        severity: 'INFO',
        scoreImpact: 0,
        description: 'HTTPS is active. Important: Having an SSL certificate does NOT guarantee website legitimacy; phishing websites frequently obtain free certificates.',
        evidence: 'Valid HTTPS protocol detected.',
        confidence: 100,
        recommendedAction: 'Always verify the full root domain name regardless of the padlock icon.',
        isConfirmedFact: true,
      });
    }

    // Rule 3: Direct IP address in URL
    const isIpAddress = /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname);
    if (isIpAddress) {
      findings.push({
        ruleId: 'RAW_IP_HOSTNAME',
        ruleName: 'Raw IP Address Hostname',
        severity: 'HIGH',
        scoreImpact: 55,
        description: 'The website uses a raw IP address instead of a domain name, a major red flag typical of transient attacker command-and-control servers.',
        evidence: `Target host: ${hostname}`,
        confidence: 95,
        recommendedAction: 'Do not interact with Web3 dApps hosted on raw IP addresses.',
        isConfirmedFact: true,
      });
    }

    // Rule 4: Homograph / Punycode detection (xn--)
    if (hostname.includes('xn--')) {
      findings.push({
        ruleId: 'PUNYCODE_HOMOGRAPH',
        ruleName: 'Punycode / Homograph Impersonation Attack',
        severity: 'CRITICAL',
        scoreImpact: 85,
        description: 'Domain utilizes internationalized unicode characters (punycode) to visually masquerade as a legitimate brand or character.',
        evidence: `Punycode identifier detected in domain: ${hostname}`,
        confidence: 95,
        recommendedAction: 'Immediate threat: High probability of visual brand spoofing designed to fool user eyes.',
        isConfirmedFact: true,
      });
    }

    // Rule 5: Brand Impersonation & Lookalike detection
    const parts = hostname.split('.');
    const tld = parts.slice(-1)[0];
    const baseDomain = parts.slice(-2).join('.');

    const isTrusted = TRUSTED_DOMAINS.has(baseDomain) || TRUSTED_DOMAINS.has(hostname);

    if (!isTrusted) {
      for (const brand of BRAND_KEYWORDS) {
        if (hostname.includes(brand)) {
          // Contains brand name but is NOT the trusted domain
          findings.push({
            ruleId: 'BRAND_IMPERSONATION',
            ruleName: `Likely ${brand.toUpperCase()} Brand Impersonation`,
            severity: 'HIGH',
            scoreImpact: 60,
            description: `The domain name contains the brand name '${brand}', but does not match any official authorized domain for this organization.`,
            evidence: `Domain '${hostname}' contains brand '${brand}', not authorized in official registry.`,
            confidence: 90,
            recommendedAction: `Verify whether this is official. Genuine ${brand} apps will never use unauthorized third-party domains.`,
            isConfirmedFact: true,
          });
          break;
        }
      }

      // Rule 6: Suspicious TLD check
      if (SUSPICIOUS_TLDS.has(tld)) {
        findings.push({
          ruleId: 'SUSPICIOUS_TLD',
          ruleName: `High-Risk Top-Level Domain (.${tld})`,
          severity: 'MEDIUM',
          scoreImpact: 25,
          description: `The .${tld} top-level domain exhibits an elevated statistical incidence of malicious abuse and phishing registration.`,
          evidence: `Top-level domain: .${tld}`,
          confidence: 80,
          recommendedAction: 'Scrutinize the site thoroughly before granting wallet approval permissions.',
          isConfirmedFact: true,
        });
      }

      // Rule 7: Excessive Subdomains / Tunneling
      if (parts.length > 3) {
        findings.push({
          ruleId: 'EXCESSIVE_SUBDOMAINS',
          ruleName: 'Deep Subdomain Nesting / Obfuscation',
          severity: 'MEDIUM',
          scoreImpact: 20,
          description: 'Domain exhibits multiple levels of nested subdomains, often used to bypass reputation filters or simulate official paths.',
          evidence: `${parts.length} domain parts identified: ${hostname}`,
          confidence: 75,
          recommendedAction: 'Examine the primary root domain name at the right-hand side of the hostname.',
          isConfirmedFact: true,
        });
      }

      // Rule 8: Suspicious keywords in URL path or query
      const suspiciousPathTerms = ['airdrop', 'claim', 'bonus', 'drain', 'connect-wallet', 'verify-phrase', 'security-update'];
      const foundTerms = suspiciousPathTerms.filter((term) => (pathname + parsed.search).toLowerCase().includes(term));
      if (foundTerms.length > 0) {
        findings.push({
          ruleId: 'SUSPICIOUS_URL_PATH',
          ruleName: 'Phishing Incentive Keywords in Path',
          severity: 'MEDIUM',
          scoreImpact: 25,
          description: `The URL contains terms commonly used to lure victims into signing unauthorized permit transactions: ${foundTerms.join(', ')}.`,
          evidence: `Identified keywords: ${foundTerms.join(', ')} in path '${pathname}'`,
          confidence: 80,
          recommendedAction: 'Legitimate protocols rarely require connecting wallets to urgently claim airdrops via arbitrary links.',
          isConfirmedFact: true,
        });
      }
    } else {
      findings.push({
        ruleId: 'VERIFIED_OFFICIAL_DOMAIN',
        ruleName: 'Verified Web3 Ecosystem Domain',
        severity: 'INFO',
        scoreImpact: -50,
        description: 'Domain is recognized as a verified, legitimate infrastructure provider or official protocol site in the Solana ecosystem.',
        evidence: `Domain matched in trusted directory: ${baseDomain}`,
        confidence: 100,
        recommendedAction: 'Verified site. Ensure you have not been redirected to a third-party frame.',
        isConfirmedFact: true,
      });
    }

    return RiskEngine.calculateAssessment(input, 'url', findings, {
      hostname,
      baseDomain,
      tld,
      protocol,
      pathname,
      isTrusted,
    });
  }
}
