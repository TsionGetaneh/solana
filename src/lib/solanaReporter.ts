import { createHash } from 'crypto';
import {
  Connection,
  Keypair,
  PublicKey,
  Transaction,
  TransactionInstruction,
} from '@solana/web3.js';

// The Solana Memo Program is the standard, cost-efficient, auditable way
// to immutably anchor arbitrary verifiable data hashes on Solana Devnet and Mainnet.
export const MEMO_PROGRAM_ID = new PublicKey('MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr');

export class SolanaReporter {
  public static calculateReportHash(target: string, category: string, description: string): string {
    const raw = `${target}:${category}:${description}:${Date.now()}`;
    return createHash('sha256').update(raw).digest('hex');
  }

  /**
   * Creates an on-chain transaction instruction containing the cryptographic hash
   * and threat metadata for user wallet signing or server relay
   */
  public static createReportTransaction(
    reporterPubkey: PublicKey,
    reportHash: string,
    target: string,
    category: string
  ): Transaction {
    const memoData = `SENTINEL_REPORT:v1:${category}:${reportHash}:${target.slice(0, 32)}`;
    const memoInstruction = new TransactionInstruction({
      keys: [{ pubkey: reporterPubkey, isSigner: true, isWritable: true }],
      programId: MEMO_PROGRAM_ID,
      data: Buffer.from(memoData, 'utf-8'),
    });

    const transaction = new Transaction().add(memoInstruction);
    transaction.feePayer = reporterPubkey;
    return transaction;
  }
}
