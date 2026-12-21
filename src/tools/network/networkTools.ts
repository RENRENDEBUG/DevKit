import ipaddr, { type IPv4, type IPv6 } from 'ipaddr.js';
import { MAX_DNS_ANSWERS } from '@/lib/limits';
import { ToolError } from '@/lib/toolError';
import {
  HTTP_STATUS_CODES,
  type HttpStatusEntry,
  type HttpStatusLanguage,
} from './httpStatusData';

/* -------------------------------------------------------------------------- */
/* HTTP status lookup                                                         */
/* -------------------------------------------------------------------------- */

export function searchHttpStatuses(
  query: string,
  language: HttpStatusLanguage,
): HttpStatusEntry[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [...HTTP_STATUS_CODES];

  return HTTP_STATUS_CODES.filter((entry) => {
    const text = `${entry.code} ${entry.name} ${entry.description.en} ${entry.description[language]}`.toLowerCase();
    return terms.every((term) => text.includes(term));
  });
}

/* -------------------------------------------------------------------------- */
/* Raw HTTP header parsing                                                    */
/* -------------------------------------------------------------------------- */

export interface ParsedHeader {
  name: string;
  value: string;
}

export interface ParsedHeaderBlock {
  headers: ParsedHeader[];
  startLine?: string;
}

const HEADER_NAME_PATTERN = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;

function isHttpStartLine(line: string): boolean {
  return (
    /^HTTP\/\d(?:\.\d)?\s+\d{3}(?:\s|$)/i.test(line) ||
    /^[A-Z]+\s+\S+\s+HTTP\/\d/i.test(line)
  );
}

/**
 * Parse "Name: value" header lines. CRLF/LF, folded continuation lines and an
 * optional HTTP request/status start line are supported. Invalid lines report
 * their 1-based source line number.
 */
export function parseRawHeaders(input: string): ParsedHeaderBlock {
  const lines = input.replace(/\r\n?/g, '\n').split('\n');
  const headers: ParsedHeader[] = [];
  let startLine: string | undefined;
  let lastHeader: ParsedHeader | null = null;
  let seenContent = false;

  lines.forEach((rawLine, lineIndex) => {
    const line = rawLine.replace(/\s+$/, '');
    if (line.trim().length === 0) return;

    if (/^[ \t]/.test(line)) {
      if (!lastHeader) {
        throw new ToolError('errors.invalidHeaderLine', { line: lineIndex + 1 });
      }
      lastHeader.value = `${lastHeader.value} ${line.trim()}`.trim();
      return;
    }

    const colon = line.indexOf(':');
    if (colon === -1) {
      if (!seenContent && !startLine && isHttpStartLine(line.trim())) {
        startLine = line.trim();
        seenContent = true;
        return;
      }
      throw new ToolError('errors.invalidHeaderLine', { line: lineIndex + 1 });
    }

    const name = line.slice(0, colon).trim();
    const value = line.slice(colon + 1).trim();
    if (!HEADER_NAME_PATTERN.test(name)) {
      throw new ToolError('errors.invalidHeaderLine', { line: lineIndex + 1 });
    }

    const header: ParsedHeader = { name, value };
    headers.push(header);
    lastHeader = header;
    seenContent = true;
  });

  return startLine ? { headers, startLine } : { headers };
}

/* -------------------------------------------------------------------------- */
/* IPv4 CIDR calculator                                                       */
/* -------------------------------------------------------------------------- */

export interface IpCalculation {
  network: string;
  broadcast: string;
  netmask: string;
  wildcard: string;
  firstHost: string;
  lastHost: string;
  totalAddresses: number;
  usableHosts: number;
}

function numberToIpv4(value: number): string {
  return [24, 16, 8, 0]
    .map((shift) => String((value >>> shift) & 0xff))
    .join('.');
}

/** Calculate network details for an IPv4 CIDR block. */
export function calculateIpv4Cidr(input: string): IpCalculation {
  const trimmed = input.trim();
  if (!trimmed.includes('/')) {
    throw new ToolError('errors.invalidCidr');
  }

  let address: IPv4 | IPv6;
  let prefixLength: number;
  try {
    [address, prefixLength] = ipaddr.parseCIDR(trimmed);
  } catch {
    throw new ToolError('errors.invalidCidr');
  }

  if (address.kind() !== 'ipv4' || prefixLength < 0 || prefixLength > 32) {
    throw new ToolError('errors.invalidCidr');
  }

  const octets = (address as IPv4).toByteArray();
  const ipNumber =
    ((octets[0] ?? 0) << 24) + ((octets[1] ?? 0) << 16) + ((octets[2] ?? 0) << 8) + (octets[3] ?? 0);
  const mask = prefixLength === 0 ? 0 : (0xffffffff << (32 - prefixLength)) >>> 0;
  const network = (ipNumber & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const totalAddresses = 2 ** (32 - prefixLength);
  const usableHosts =
    prefixLength === 32 ? 1 : prefixLength === 31 ? 2 : totalAddresses - 2;
  const firstHost = prefixLength >= 31 ? network : network + 1;
  const lastHost = prefixLength >= 31 ? broadcast : broadcast - 1;

  return {
    network: numberToIpv4(network),
    broadcast: numberToIpv4(broadcast),
    netmask: numberToIpv4(mask),
    wildcard: numberToIpv4(~mask >>> 0),
    firstHost: numberToIpv4(firstHost),
    lastHost: numberToIpv4(lastHost),
    totalAddresses,
    usableHosts,
  };
}

/* -------------------------------------------------------------------------- */
/* DNS-over-HTTPS lookup                                                      */
/* -------------------------------------------------------------------------- */

export type DnsRecordType = 'A' | 'AAAA' | 'CNAME' | 'MX' | 'NS' | 'TXT' | 'SOA' | 'CAA';
export type DnsProvider = 'cloudflare' | 'google' | 'alidns';

export interface DnsAnswer {
  name: string;
  type: string;
  ttl: number;
  data: string;
}

export interface DnsLookupResult {
  domain: string;
  type: DnsRecordType;
  provider: DnsProvider;
  status: number;
  answers: DnsAnswer[];
}

interface DohAnswer {
  name?: string;
  type?: number;
  TTL?: number;
  data?: string;
}

interface DohResponse {
  Status?: number;
  Answer?: DohAnswer[];
}

const DNS_TYPE_CODES: Record<number, string> = {
  1: 'A',
  2: 'NS',
  5: 'CNAME',
  6: 'SOA',
  12: 'PTR',
  15: 'MX',
  16: 'TXT',
  28: 'AAAA',
  33: 'SRV',
  35: 'NAPTR',
  43: 'DS',
  44: 'SSHFP',
  46: 'RRSIG',
  47: 'NSEC',
  48: 'DNSKEY',
  50: 'NSEC3',
  51: 'NSEC3PARAM',
  52: 'TLSA',
  59: 'CDS',
  60: 'CDNSKEY',
  64: 'SVCB',
  65: 'HTTPS',
  99: 'SPF',
  257: 'CAA',
};

export function normalizeDomain(input: string): string {
  return input.trim().replace(/\.$/, '').toLowerCase();
}

export function isValidDomainName(domain: string): boolean {
  if (domain.length === 0 || domain.length > 253) return false;
  return domain.split('.').every(
    (label) =>
      label.length >= 1 &&
      label.length <= 63 &&
      /^[A-Za-z0-9_](?:[A-Za-z0-9_-]{0,61}[A-Za-z0-9_])?$/.test(label),
  );
}

/** Parse a DNS-over-HTTPS JSON response. Never performs network I/O. */
export function parseDohResponse(
  json: DohResponse,
  domain: string,
  type: DnsRecordType,
  provider: DnsProvider,
): DnsLookupResult {
  const status = typeof json.Status === 'number' ? json.Status : 0;
  const answerList = Array.isArray(json.Answer) ? json.Answer.slice(0, MAX_DNS_ANSWERS) : [];
  const answers: DnsAnswer[] = answerList.map((answer) => ({
    name: String(answer.name ?? ''),
    type: DNS_TYPE_CODES[answer.type ?? -1] ?? String(answer.type ?? ''),
    ttl: typeof answer.TTL === 'number' ? answer.TTL : 0,
    data: String(answer.data ?? ''),
  }));
  return { domain, type, provider, status, answers };
}

function dohEndpoint(domain: string, type: DnsRecordType, provider: DnsProvider): string {
  const params = new URLSearchParams({ name: domain, type });
  if (provider === 'google') return `https://dns.google/resolve?${params.toString()}`;
  if (provider === 'alidns') return `https://dns.alidns.com/resolve?${params.toString()}`;
  return `https://cloudflare-dns.com/dns-query?${params.toString()}`;
}

/**
 * Query DNS records through a DoH JSON endpoint. The query (domain and record
 * type) is sent to the selected provider; this fact is disclosed in the UI.
 */
export async function lookupDns(
  domainInput: string,
  type: DnsRecordType,
  provider: DnsProvider,
  signal?: AbortSignal,
  fetchImpl: typeof fetch = fetch,
): Promise<DnsLookupResult> {
  const domain = normalizeDomain(domainInput);
  if (!isValidDomainName(domain)) {
    throw new ToolError('errors.invalidDomain');
  }

  let response: Response;
  try {
    response = await fetchImpl(dohEndpoint(domain, type, provider), {
      headers: { Accept: 'application/dns-json' },
      signal,
    });
  } catch (error) {
    if ((error as { name?: string } | null)?.name === 'AbortError') throw error;
    throw new ToolError('errors.dnsFailed', {
      message: error instanceof Error ? error.message : '',
    });
  }

  if (!response.ok) {
    throw new ToolError('errors.dnsFailed', { message: `HTTP ${response.status}` });
  }

  let json: DohResponse;
  try {
    json = (await response.json()) as DohResponse;
  } catch {
    throw new ToolError('errors.dnsFailed', { message: 'Invalid JSON response' });
  }

  return parseDohResponse(json, domain, type, provider);
}
