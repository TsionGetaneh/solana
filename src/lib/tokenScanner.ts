import { Connection, PublicKey } from '@solana/web3.js';
import { Finding, RiskAssessment } from '../types/security';
import { RiskEngine } from './riskEngine';

const TOKEN_PROGRAM_ID = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
const TOKEN_2022_PROGRAM_ID = 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb';

// Known scam or rugpull token mints
const KNOWN_FLAGGED_MINTS = new Set([
  'Scam111111111111111111111111111111111111111',
  'RugPu111111111111111111111111111111111111111',
  'FakeUSDC111111111111111111111111111111111111',
]);

export class TokenScannerService {
  private static getRpcUrl(): string {
    return process.env.NEXT_PUBLIC_SOLANA_RPC_URL || 'https://api.devnet.solana.com';
  }

  public static async scanToken(mintAddress: string): Promise<RiskAssessment> {
    let pubkey: PublicKey;
    try {
      pubkey = new PublicKey(mintAddress);
    } catch {
      throw new Error('Invalid Solana token mint address format.');
    }

    const connection = new Connection(this.getRpcUrl(), 'confirmed');
    const findings: Finding[] = [];

    // Check blacklist
    if (KNOWN_FLAGGED_MINTS.has(mintAddress)) {
      findings.push({
        ruleId: 'BLACKLISTED_TOKEN',
        ruleName: 'Known Malicious Token Mint',
        severity: 'CRITICAL',
        scoreImpact: 95,
        description: 'This token mint address is tagged as a scam, honeypot, or fraudulent copycat in threat databases.',
        evidence: `Direct match against threat intelligence registry for mint ${mintAddress.slice(0, 8)}...`,
        confidence: 99,
        recommendedAction: 'Do not trade or accept this token. Do not interact with liquidity pools.',
        isConfirmedFact: true,
      });
    }

    let accountInfo = null;
    try {
      accountInfo = await connection.getAccountInfo(pubkey);
    } catch (err) {
      console.warn('RPC failure during getAccountInfo for token mint:', err);
    }

    if (!accountInfo) {
      return RiskEngine.calculateAssessment(
        mintAddress,
        'token',
        findings,
        { onChainExists: false },
        true
      );
    }

    const ownerProgram = accountInfo.owner.toBase58();
    const isStandardToken = ownerProgram === TOKEN_PROGRAM_ID;
    const isToken2022 = ownerProgram === TOKEN_2022_PROGRAM_ID;

    if (!isStandardToken && !isToken2022) {
      findings.push({
        ruleId: 'INVALID_TOKEN_PROGRAM',
        ruleName: 'Non-Standard Token Owner Program',
        severity: 'HIGH',
        scoreImpact: 50,
        description: `This account is owned by ${ownerProgram}, not the standard SPL Token or Token-2022 program.`,
        evidence: `Owner: ${ownerProgram}`,
        confidence: 95,
        recommendedAction: 'Verify if this is a custom contract wrapping token logic or an unverified program.',
        isConfirmedFact: true,
      });
    }

    // Inspect Mint Account Data (Standard SPL Mint is 82 bytes)
    let mintAuthority: string | null = null;
    let freezeAuthority: string | null = null;
    let supply: bigint = BigInt(0);
    let decimals: number = 0;
    let isInitialized = false;

    if (accountInfo.data.length >= 82) {
      const data = accountInfo.data;
      // Mint authority: option (4 bytes LE) + 32 bytes pubkey
      const mintAuthorityOption = data.readUInt32LE(0);
      if (mintAuthorityOption === 1) {
        mintAuthority = new PublicKey(data.subarray(4, 36)).toBase58();
      }

      // Supply: 8 bytes LE at offset 36
      supply = data.readBigUInt64LE(36);
      decimals = data.readUInt8(44);
      isInitialized = data.readUInt8(45) === 1;

      // Freeze authority: option (4 bytes LE) at offset 46 + 32 bytes pubkey at offset 50
      const freezeAuthorityOption = data.readUInt32LE(46);
      if (freezeAuthorityOption === 1) {
        freezeAuthority = new PublicKey(data.subarray(50, 82)).toBase58();
      }
    }

    // Evaluate Mint Authority
    if (mintAuthority) {
      findings.push({
        ruleId: 'ACTIVE_MINT_AUTHORITY',
        ruleName: 'Active Mint Authority (Inflation Risk)',
        severity: 'MEDIUM',
        scoreImpact: 30,
        description: 'The token creator or authority can unilaterally mint new tokens, potentially diluting holders or dumping supply.',
        evidence: `Mint Authority is currently active: ${mintAuthority}`,
        confidence: 100,
        recommendedAction: 'Verify whether the project has locked or renounced minting, or if multi-sig governance governs it.',
        isConfirmedFact: true,
      });
    } else {
      findings.push({
        ruleId: 'RENOUNCED_MINT_AUTHORITY',
        ruleName: 'Fixed Supply (Mint Authority Renounced)',
        severity: 'INFO',
        scoreImpact: -10,
        description: 'Mint authority is permanently disabled. No further tokens can be created.',
        evidence: 'Mint authority set to null / renounced on-chain.',
        confidence: 100,
        recommendedAction: 'Positive indicator: Supply cannot be inflated by the creator.',
        isConfirmedFact: true,
      });
    }

    // Evaluate Freeze Authority
    if (freezeAuthority) {
      findings.push({
        ruleId: 'ACTIVE_FREEZE_AUTHORITY',
        ruleName: 'Active Freeze Authority (Honeypot / Lock Risk)',
        severity: 'HIGH',
        scoreImpact: 45,
        description: 'The freeze authority possesses permission to freeze any holder token account, preventing transfers, selling, or swapping.',
        evidence: `Freeze Authority is enabled: ${freezeAuthority}`,
        confidence: 100,
        recommendedAction: 'High risk indicator: Ensure this is a regulated asset (like USDC) or avoid trading unknown meme/utility tokens with freeze powers.',
        isConfirmedFact: true,
      });
    } else {
      findings.push({
        ruleId: 'NO_FREEZE_AUTHORITY',
        ruleName: 'No Freeze Authority (Censorship Resistant)',
        severity: 'INFO',
        scoreImpact: -5,
        description: 'No freeze authority exists. User token balances cannot be frozen or blacklisted by the creator.',
        evidence: 'Freeze authority set to null.',
        confidence: 100,
        recommendedAction: 'Positive indicator: Holder balances are not freezable on-chain.',
        isConfirmedFact: true,
      });
    }

    // Supply evaluation
    if (supply === BigInt(0)) {
      findings.push({
        ruleId: 'ZERO_SUPPLY',
        ruleName: 'Zero Circulating Supply',
        severity: 'LOW',
        scoreImpact: 15,
        description: 'The mint exists on-chain but currently has 0 supply minted.',
        evidence: `Total supply: 0 with ${decimals} decimals.`,
        confidence: 100,
        recommendedAction: 'Check project launch schedule; trading a 0-supply token is impossible.',
        isConfirmedFact: true,
      });
    }

    // Check largest token accounts for concentration
    let largestAccounts: any[] = [];
    try {
      const largest = await connection.getTokenLargestAccounts(pubkey);
      largestAccounts = largest.value || [];
      if (largestAccounts.length > 0 && supply > BigInt(0)) {
        const topHolderAmount = BigInt(largestAccounts[0].amount);
        const topHolderPct = Number((topHolderAmount * BigInt(100)) / supply);

        if (topHolderPct > 60) {
          findings.push({
            ruleId: 'HIGH_HOLDER_CONCENTRATION',
            ruleName: 'Critical Holder Concentration',
            severity: 'HIGH',
            scoreImpact: 40,
            description: `The top single holder controls over ${topHolderPct}% of the circulating token supply, posing catastrophic dump/liquidity extraction risk.`,
            evidence: `Top holder (${largestAccounts[0].address.toBase58().slice(0, 6)}...) holds ${topHolderPct}% of supply.`,
            confidence: 90,
            recommendedAction: 'Verify if the top account is a timelocked escrow, LP pool, or creator wallet.',
            isConfirmedFact: true,
          });
        }
      }
    } catch (largestErr) {
      console.warn('Unable to retrieve largest accounts for mint:', largestErr);
    }

    return RiskEngine.calculateAssessment(mintAddress, 'token', findings, {
      program: ownerProgram,
      isToken2022,
      decimals,
      supply: supply.toString(),
      mintAuthority,
      freezeAuthority,
      topHoldersCount: largestAccounts.length,
    });
  }
}
