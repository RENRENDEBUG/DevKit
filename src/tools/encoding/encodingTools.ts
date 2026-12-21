import { decode as heDecode, encode as heEncode } from 'he';
import { ToolError } from '@/lib/toolError';

export type Base64Variant = 'standard' | 'base64url';
export type UrlScope = 'component' | 'uri';

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder('utf-8', { fatal: true });

function bytesToBinaryString(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let index = 0; index < bytes.length; index += chunkSize) {
    const chunk = bytes.subarray(index, index + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return binary;
}

function binaryStringToBytes(binary: string): Uint8Array {
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

/** Encode UTF-8 text as Base64 or Base64URL (unpadded). */
export function encodeBase64(input: string, variant: Base64Variant = 'standard'): string {
  const base64 = btoa(bytesToBinaryString(textEncoder.encode(input)));
  return variant === 'base64url' ? base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '') : base64;
}

/**
 * Decode Base64/Base64URL back to UTF-8 text. Whitespace is ignored so wrapped
 * Base64 pasted from files still works. Invalid bytes and alphabets are rejected.
 */
export function decodeBase64(input: string, variant: Base64Variant = 'standard'): string {
  const compact = input.replace(/\s+/g, '');
  if (compact.length === 0) return '';

  let normalized = compact;
  if (variant === 'base64url') {
    normalized = normalized.replace(/-/g, '+').replace(/_/g, '/');
    if (!/^[A-Za-z0-9+/]*$/.test(normalized)) {
      throw new ToolError('errors.invalidBase64');
    }
  } else if (!/^[A-Za-z0-9+/]*={0,2}$/.test(normalized)) {
    throw new ToolError('errors.invalidBase64');
  }

  // Remove existing padding, validate length, then re-pad to a multiple of four.
  const unpadded = normalized.replace(/=+$/g, '');
  if (unpadded.length % 4 === 1) {
    throw new ToolError('errors.invalidBase64');
  }
  normalized = unpadded.padEnd(Math.ceil(unpadded.length / 4) * 4, '=');

  let binary: string;
  try {
    binary = atob(normalized);
  } catch {
    throw new ToolError('errors.invalidBase64');
  }

  try {
    return textDecoder.decode(binaryStringToBytes(binary));
  } catch {
    // The payload is valid Base64 but not valid UTF-8 text.
    throw new ToolError('errors.invalidBase64');
  }
}

export function encodeUrl(input: string, scope: UrlScope = 'component'): string {
  try {
    return scope === 'component' ? encodeURIComponent(input) : encodeURI(input);
  } catch {
    throw new ToolError('errors.invalidUrlEncoding');
  }
}

export function decodeUrl(input: string, scope: UrlScope = 'component'): string {
  try {
    return scope === 'component' ? decodeURIComponent(input) : decodeURI(input);
  } catch {
    throw new ToolError('errors.invalidUrlEncoding');
  }
}

/** Escape text as HTML entities. Named references are used where available. */
export function encodeHtmlEntities(input: string): string {
  return heEncode(input, { useNamedReferences: true });
}

/** Decode named and numeric HTML entities without executing any markup. */
export function decodeHtmlEntities(input: string): string {
  return heDecode(input);
}

function codePointToEscape(codePoint: number): string {
  if (codePoint <= 0xffff) {
    return `\\u${codePoint.toString(16).toUpperCase().padStart(4, '0')}`;
  }
  return `\\u{${codePoint.toString(16).toUpperCase()}}`;
}

/** Convert text into JavaScript-style Unicode escape sequences. */
export function textToUnicodeEscapes(input: string, nonAsciiOnly = false): string {
  let output = '';
  for (const character of input) {
    const codePoint = character.codePointAt(0);
    if (codePoint === undefined) continue;
    if (nonAsciiOnly && codePoint <= 0x7f) {
      output += character;
    } else {
      output += codePointToEscape(codePoint);
    }
  }
  return output;
}

/**
 * Convert \uXXXX and \u{XXXXX} escapes back to text.
 * Malformed escapes produce a localized error instead of being left ambiguous.
 */
export function unicodeEscapesToText(input: string): string {
  let output = '';
  let index = 0;

  while (index < input.length) {
    if (input[index] !== '\\' || input[index + 1] !== 'u') {
      output += input[index];
      index += 1;
      continue;
    }

    const rest = input.slice(index);
    const braced = /^\\u\{([0-9a-fA-F]+)\}/.exec(rest);
    if (braced) {
      const codePoint = Number.parseInt(braced[1] ?? '', 16);
      if (codePoint > 0x10ffff) {
        throw new ToolError('errors.invalidUnicodeEscape', { sequence: braced[0] });
      }
      output += String.fromCodePoint(codePoint);
      index += braced[0].length;
      continue;
    }

    const fixed = /^\\u([0-9a-fA-F]{4})/.exec(rest);
    if (fixed) {
      output += String.fromCharCode(Number.parseInt(fixed[1] ?? '', 16));
      index += fixed[0].length;
      continue;
    }

    throw new ToolError('errors.invalidUnicodeEscape', { sequence: rest.slice(0, 6) });
  }

  return output;
}

export interface DecodedJwt {
  header: unknown;
  payload: unknown;
  signature: string;
  encoded: {
    header: string;
    payload: string;
    signature: string;
  };
}

function decodeJwtJsonSegment(
  segment: string,
  name: 'header' | 'payload',
): unknown {
  let text: string;
  try {
    text = decodeBase64(segment, 'base64url');
  } catch {
    throw new ToolError('errors.invalidJwt');
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new ToolError('errors.invalidJwtJson', { segment: name });
  }
}

/**
 * Decode a compact JWT for inspection only. No signature verification is
 * performed and no cryptographic claim is made about the result.
 */
export function decodeJwt(token: string): DecodedJwt {
  const parts = token.trim().split('.');
  if (parts.length !== 3) {
    throw new ToolError('errors.invalidJwt');
  }
  const [encodedHeader = '', encodedPayload = '', encodedSignature = ''] = parts;

  return {
    header: decodeJwtJsonSegment(encodedHeader, 'header'),
    payload: decodeJwtJsonSegment(encodedPayload, 'payload'),
    signature: encodedSignature,
    encoded: {
      header: encodedHeader,
      payload: encodedPayload,
      signature: encodedSignature,
    },
  };
}
