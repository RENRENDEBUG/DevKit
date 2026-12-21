import SparkMD5 from 'spark-md5';
import { ToolError } from '@/lib/toolError';

export const HASH_ALGORITHMS = ['MD5', 'SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const;
export type HashAlgorithm = (typeof HASH_ALGORITHMS)[number];

const textEncoder = new TextEncoder();

export interface HashResult {
  algorithm: HashAlgorithm;
  hash: string;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** Compute a digest locally. MD5 uses spark-md5; SHA-* use the Web Crypto API. */
export async function computeHash(text: string, algorithm: HashAlgorithm): Promise<string> {
  if (algorithm === 'MD5') {
    return SparkMD5.hash(text).toLowerCase();
  }

  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new ToolError('errors.hashingUnavailable');
  }

  try {
    const digest = await crypto.subtle.digest(algorithm, textEncoder.encode(text));
    return bytesToHex(new Uint8Array(digest));
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    throw new ToolError('errors.hashingFailed', { message });
  }
}

export async function computeHashes(
  text: string,
  algorithms: readonly HashAlgorithm[],
): Promise<HashResult[]> {
  const hashes = await Promise.all(
    algorithms.map(async (algorithm) => ({ algorithm, hash: await computeHash(text, algorithm) })),
  );
  return hashes;
}
