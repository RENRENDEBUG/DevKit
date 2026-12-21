import { MAX_UUID_COUNT, MIN_UUID_COUNT } from '@/lib/limits';
import { ToolError } from '@/lib/toolError';

/** Generate a single RFC 4122 version 4 UUID using a CSPRNG. */
export function generateUuidV4(): string {
  if (typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  // Version 4 and RFC 4122 variant bits.
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40;
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function generateUuids(count: number, uppercase = false): string[] {
  if (!Number.isInteger(count) || count < MIN_UUID_COUNT || count > MAX_UUID_COUNT) {
    throw new ToolError('errors.invalidCount', { min: MIN_UUID_COUNT, max: MAX_UUID_COUNT });
  }
  return Array.from({ length: count }, () => {
    const uuid = generateUuidV4();
    return uppercase ? uuid.toUpperCase() : uuid;
  });
}
