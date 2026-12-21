import { describe, expect, it, vi } from 'vitest';
import { ToolError } from '@/lib/toolError';
import {
  executeApiRequest,
  formatResponseBody,
  normalizeRequestUrl,
  readResponseBodyWithLimit,
} from '@/tools/network/apiTools';
import { HTTP_STATUS_CODES } from '@/tools/network/httpStatusData';
import {
  calculateIpv4Cidr,
  isValidDomainName,
  lookupDns,
  normalizeDomain,
  parseDohResponse,
  parseRawHeaders,
  searchHttpStatuses,
} from '@/tools/network/networkTools';

function expectToolError(action: () => unknown, key: string) {
  expect(action).toThrow(ToolError);
  try {
    action();
  } catch (error) {
    expect((error as ToolError).key).toBe(key);
  }
}

describe('HTTP status lookup', () => {
  it('contains unique codes spanning all status classes', () => {
    const codes = HTTP_STATUS_CODES.map((entry) => entry.code);
    expect(new Set(codes).size).toBe(codes.length);
    expect(codes).toContain(200);
    expect(codes).toContain(301);
    expect(codes).toContain(404);
    expect(codes).toContain(503);
    expect(codes.some((code) => code >= 100 && code < 200)).toBe(true);
    expect(codes.some((code) => code >= 500 && code < 600)).toBe(true);
  });

  it('finds codes by number, name or localized description', () => {
    expect(searchHttpStatuses('404', 'en').map((entry) => entry.code)).toContain(404);
    expect(searchHttpStatuses('not found', 'en').map((entry) => entry.code)).toEqual([404]);
    expect(searchHttpStatuses('找不到', 'zh-CN').map((entry) => entry.code)).toContain(404);
    expect(searchHttpStatuses('redirect', 'en').length).toBe(2);
    expect(searchHttpStatuses('zzzz', 'en')).toEqual([]);
    expect(searchHttpStatuses('', 'en')).toHaveLength(HTTP_STATUS_CODES.length);
  });
});

describe('HTTP header parser', () => {
  it('parses CRLF headers and an optional HTTP status line', () => {
    const result = parseRawHeaders(
      'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nX-Test: a\r\n b\r\nSet-Cookie: a=1\r\nSet-Cookie: b=2\r\n',
    );
    expect(result.startLine).toBe('HTTP/1.1 200 OK');
    expect(result.headers).toEqual([
      { name: 'Content-Type', value: 'application/json' },
      { name: 'X-Test', value: 'a b' },
      { name: 'Set-Cookie', value: 'a=1' },
      { name: 'Set-Cookie', value: 'b=2' },
    ]);
  });

  it('supports an optional request line', () => {
    const result = parseRawHeaders('GET /api/items HTTP/1.1\nHost: example.com\nAccept: */*');
    expect(result.startLine).toBe('GET /api/items HTTP/1.1');
    expect(result.headers).toHaveLength(2);
  });

  it('returns an empty list for blank input', () => {
    expect(parseRawHeaders('   \n\n')).toEqual({ headers: [] });
  });

  it('rejects malformed lines with their line number', () => {
    try {
      parseRawHeaders('Host: example.com\nThis is not a header');
      throw new Error('expected parser to throw');
    } catch (error) {
      expect(error).toBeInstanceOf(ToolError);
      expect((error as ToolError).key).toBe('errors.invalidHeaderLine');
      expect((error as ToolError).params).toEqual({ line: 2 });
    }

    expectToolError(() => parseRawHeaders('Bad Header: value'), 'errors.invalidHeaderLine');
    expectToolError(() => parseRawHeaders('  orphaned-continuation'), 'errors.invalidHeaderLine');
  });
});

describe('IPv4 CIDR calculator', () => {
  it('calculates a typical /24 network', () => {
    expect(calculateIpv4Cidr('192.168.1.10/24')).toEqual({
      network: '192.168.1.0',
      broadcast: '192.168.1.255',
      netmask: '255.255.255.0',
      wildcard: '0.0.0.255',
      firstHost: '192.168.1.1',
      lastHost: '192.168.1.254',
      totalAddresses: 256,
      usableHosts: 254,
    });
  });

  it('handles /30, /31 and /32 prefixes', () => {
    const slash30 = calculateIpv4Cidr('10.0.0.5/30');
    expect(slash30.network).toBe('10.0.0.4');
    expect(slash30.broadcast).toBe('10.0.0.7');
    expect(slash30.totalAddresses).toBe(4);
    expect(slash30.usableHosts).toBe(2);
    expect(slash30.firstHost).toBe('10.0.0.5');
    expect(slash30.lastHost).toBe('10.0.0.6');

    const slash31 = calculateIpv4Cidr('10.0.0.0/31');
    expect(slash31.totalAddresses).toBe(2);
    expect(slash31.usableHosts).toBe(2);
    expect(slash31.firstHost).toBe('10.0.0.0');
    expect(slash31.lastHost).toBe('10.0.0.1');

    const slash32 = calculateIpv4Cidr('10.0.0.7/32');
    expect(slash32.totalAddresses).toBe(1);
    expect(slash32.usableHosts).toBe(1);
    expect(slash32.network).toBe('10.0.0.7');
    expect(slash32.broadcast).toBe('10.0.0.7');
  });

  it('handles the default route /0 and large /8 blocks', () => {
    const all = calculateIpv4Cidr('0.0.0.0/0');
    expect(all.network).toBe('0.0.0.0');
    expect(all.broadcast).toBe('255.255.255.255');
    expect(all.netmask).toBe('0.0.0.0');
    expect(all.wildcard).toBe('255.255.255.255');
    expect(all.totalAddresses).toBe(4_294_967_296);
    expect(all.usableHosts).toBe(4_294_967_294);

    const privateRange = calculateIpv4Cidr('10.1.2.3/8');
    expect(privateRange.network).toBe('10.0.0.0');
    expect(privateRange.broadcast).toBe('10.255.255.255');
  });

  it('rejects missing prefixes, IPv6 and malformed addresses', () => {
    expectToolError(() => calculateIpv4Cidr('192.168.1.1'), 'errors.invalidCidr');
    expectToolError(() => calculateIpv4Cidr('2001:db8::/32'), 'errors.invalidCidr');
    expectToolError(() => calculateIpv4Cidr('192.168.1.1/33'), 'errors.invalidCidr');
    expectToolError(() => calculateIpv4Cidr('999.1.1.1/24'), 'errors.invalidCidr');
    expectToolError(() => calculateIpv4Cidr(''), 'errors.invalidCidr');
  });
});

describe('DNS lookup helpers', () => {
  it('validates and normalizes domain names', () => {
    expect(normalizeDomain('Example.COM.')).toBe('example.com');
    expect(isValidDomainName('example.com')).toBe(true);
    expect(isValidDomainName('_dmarc.example.com')).toBe(true);
    expect(isValidDomainName('sub-domain.example.co.uk')).toBe(true);
    expect(isValidDomainName('not a domain')).toBe(false);
    expect(isValidDomainName('-bad.example')).toBe(false);
    expect(isValidDomainName('a..b')).toBe(false);
    expect(isValidDomainName('a'.repeat(64) + '.com')).toBe(false);
  });

  it('normalizes DoH answers and status', () => {
    const result = parseDohResponse(
      {
        Status: 0,
        Answer: [
          { name: 'example.com.', type: 1, TTL: 300, data: '93.184.216.34' },
          { name: 'example.com.', type: 28, TTL: 300, data: '2606:2800:220:1:248:1893:25c8:1946' },
        ],
      },
      'example.com',
      'A',
      'cloudflare',
    );
    expect(result.status).toBe(0);
    expect(result.answers).toEqual([
      { name: 'example.com.', type: 'A', ttl: 300, data: '93.184.216.34' },
      {
        name: 'example.com.',
        type: 'AAAA',
        ttl: 300,
        data: '2606:2800:220:1:248:1893:25c8:1946',
      },
    ]);
  });

  it('caps the number of answers and handles missing Answer lists', () => {
    const many = {
      Status: 0,
      Answer: Array.from({ length: 150 }, (_, index) => ({
        name: 'example.com.',
        type: 1,
        TTL: 60,
        data: `192.0.2.${index % 256}`,
      })),
    };
    expect(parseDohResponse(many, 'example.com', 'A', 'google').answers.length).toBe(100);
    expect(parseDohResponse({ Status: 3 }, 'missing.example', 'A', 'google')).toMatchObject({
      status: 3,
      answers: [],
    });
  });

  it('queries the selected DoH provider and rejects invalid domains before fetching', async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(
        JSON.stringify({
          Status: 0,
          Answer: [{ name: 'example.com.', type: 1, TTL: 60, data: '93.184.216.34' }],
        }),
        { status: 200, headers: { 'content-type': 'application/dns-json' } },
      ),
    ) as unknown as typeof fetch;

    const result = await lookupDns('Example.com.', 'A', 'cloudflare', undefined, fetchImpl);
    expect(result.domain).toBe('example.com');
    expect(result.answers[0]?.data).toBe('93.184.216.34');
    expect(fetchImpl).toHaveBeenCalledWith(
      'https://cloudflare-dns.com/dns-query?name=example.com&type=A',
      expect.objectContaining({ headers: { Accept: 'application/dns-json' } }),
    );

    await lookupDns('example.com', 'MX', 'google', undefined, fetchImpl);
    expect(fetchImpl).toHaveBeenLastCalledWith(
      'https://dns.google/resolve?name=example.com&type=MX',
      expect.anything(),
    );

    await lookupDns('example.com', 'AAAA', 'alidns', undefined, fetchImpl);
    expect(fetchImpl).toHaveBeenLastCalledWith(
      'https://dns.alidns.com/resolve?name=example.com&type=AAAA',
      expect.anything(),
    );

    await expect(lookupDns('bad domain', 'A', 'cloudflare', undefined, fetchImpl)).rejects.toMatchObject({
      key: 'errors.invalidDomain',
    });
    expect(fetchImpl).toHaveBeenCalledTimes(3);
  });
});

describe('API tester helpers', () => {
  it('normalizes URLs and accepts only HTTP(S)', () => {
    expect(normalizeRequestUrl('example.com/api')).toBe('https://example.com/api');
    expect(normalizeRequestUrl(' http://localhost:3000/a?b=1 ')).toBe('http://localhost:3000/a?b=1');
    expect(() => normalizeRequestUrl('')).toThrow(ToolError);
    expectToolError(() => normalizeRequestUrl('ftp://example.com/file'), 'errors.invalidUrl');
    expectToolError(() => normalizeRequestUrl('javascript:alert(1)'), 'errors.invalidUrl');
    expectToolError(() => normalizeRequestUrl('http://'), 'errors.invalidUrl');
  });

  it('reads at most the configured number of bytes and flags truncation', async () => {
    const small = await readResponseBodyWithLimit(new Response('hello'), 100);
    expect(new TextDecoder().decode(small.bytes)).toBe('hello');
    expect(small.truncated).toBe(false);

    const limited = await readResponseBodyWithLimit(new Response('abcdefghij'), 4);
    expect(new TextDecoder().decode(limited.bytes)).toBe('abcd');
    expect(limited.truncated).toBe(true);
  });

  it('pretty-prints JSON bodies only when the content type is JSON', () => {
    expect(formatResponseBody('application/json; charset=utf-8', '{"a":1}')).toBe(
      '{\n  "a": 1\n}',
    );
    expect(formatResponseBody('text/plain', '{"a":1}')).toBe('{"a":1}');
    expect(formatResponseBody('application/json', 'not json')).toBe('not json');
  });

  it('sends the request with parsed headers and returns a structured response', async () => {
    const fetchImpl = vi.fn(async () =>
      new Response('{"ok":true}', {
        status: 201,
        statusText: 'Created',
        headers: { 'content-type': 'application/json', 'x-request-id': 'abc123' },
      }),
    ) as unknown as typeof fetch;

    const response = await executeApiRequest(
      {
        method: 'POST',
        url: 'https://api.example.com/items',
        headers: 'Content-Type: application/json\nX-Token: secret',
        body: '{"name":"DevKit"}',
      },
      { fetchImpl },
    );

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = (fetchImpl as unknown as ReturnType<typeof vi.fn>).mock.calls[0] as [
      string,
      RequestInit,
    ];
    expect(url).toBe('https://api.example.com/items');
    expect(init.method).toBe('POST');
    expect(init.body).toBe('{"name":"DevKit"}');
    expect((init.headers as Headers).get('x-token')).toBe('secret');

    expect(response.status).toBe(201);
    expect(response.statusText).toBe('Created');
    expect(response.body).toBe('{\n  "ok": true\n}');
    expect(response.truncated).toBe(false);
    expect(response.sizeBytes).toBe(11);
    expect(response.durationMs).toBeGreaterThanOrEqual(0);
    expect(response.headers).toEqual(
      expect.arrayContaining([{ name: 'x-request-id', value: 'abc123' }]),
    );
  });

  it('does not send a body for GET or HEAD requests', async () => {
    const fetchImpl = vi.fn(async () => new Response('ok')) as unknown as typeof fetch;
    await executeApiRequest(
      { method: 'GET', url: 'https://example.com', headers: '', body: 'ignored' },
      { fetchImpl },
    );
    const [, init] = (fetchImpl as unknown as ReturnType<typeof vi.fn>).mock.calls[0] as [
      string,
      RequestInit,
    ];
    expect(init.body).toBeUndefined();
  });

  it('reports malformed headers and network errors as ToolErrors', async () => {
    const failingFetch = vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    }) as unknown as typeof fetch;

    await expect(
      executeApiRequest(
        { method: 'GET', url: 'https://example.com', headers: 'Broken header', body: '' },
        { fetchImpl: failingFetch },
      ),
    ).rejects.toMatchObject({ key: 'errors.invalidHeaderLine' });
    expect(failingFetch).not.toHaveBeenCalled();

    await expect(
      executeApiRequest(
        { method: 'GET', url: 'https://example.com', headers: '', body: '' },
        { fetchImpl: failingFetch },
      ),
    ).rejects.toMatchObject({ key: 'errors.requestFailed' });
  });
});
