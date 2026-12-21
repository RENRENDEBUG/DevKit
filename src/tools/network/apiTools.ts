import { MAX_RESPONSE_BYTES } from '@/lib/limits';
import { ToolError } from '@/lib/toolError';
import { parseRawHeaders, type ParsedHeader } from './networkTools';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';

export interface ApiRequestOptions {
  method: HttpMethod;
  url: string;
  headers: string;
  body: string;
}

export interface ApiResponseData {
  status: number;
  statusText: string;
  headers: ParsedHeader[];
  body: string;
  contentType: string;
  durationMs: number;
  sizeBytes: number;
  truncated: boolean;
}

export interface ApiRequestRuntime {
  signal?: AbortSignal;
  fetchImpl?: typeof fetch;
}

const BODY_METHODS: ReadonlySet<HttpMethod> = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function methodAllowsBody(method: HttpMethod): boolean {
  return BODY_METHODS.has(method);
}

/** Add https:// when the user omits a scheme and accept only HTTP(S) URLs. */
export function normalizeRequestUrl(input: string): string {
  const trimmed = input.trim();
  if (trimmed.length === 0) throw new ToolError('errors.invalidUrl');

  const withScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    throw new ToolError('errors.invalidUrl');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new ToolError('errors.invalidUrl');
  }
  return parsed.toString();
}

export function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as { name?: unknown }).name === 'AbortError'
  );
}

export interface LimitedBody {
  bytes: Uint8Array;
  truncated: boolean;
}

/** Read a response body, cancelling the stream once the byte limit is reached. */
export async function readResponseBodyWithLimit(
  response: Response,
  limit = MAX_RESPONSE_BYTES,
): Promise<LimitedBody> {
  if (!response.body) {
    const buffer = new Uint8Array(await response.arrayBuffer());
    if (buffer.byteLength <= limit) return { bytes: buffer, truncated: false };
    return { bytes: buffer.slice(0, limit), truncated: true };
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  let truncated = false;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || value.byteLength === 0) continue;

      if (total + value.byteLength > limit) {
        const remaining = limit - total;
        if (remaining > 0) {
          chunks.push(value.subarray(0, remaining));
          total += remaining;
        }
        truncated = true;
        await reader.cancel().catch(() => undefined);
        break;
      }

      chunks.push(value);
      total += value.byteLength;
    }
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // The lock may already be released after cancellation.
    }
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { bytes, truncated };
}

export function formatResponseBody(contentType: string, text: string): string {
  if (!contentType.toLowerCase().includes('json') || text.trim().length === 0) return text;
  try {
    return JSON.stringify(JSON.parse(text) as unknown, null, 2);
  } catch {
    return text;
  }
}

function decodeUtf8(bytes: Uint8Array): string {
  return new TextDecoder('utf-8').decode(bytes);
}

/**
 * Send an HTTP request directly from the browser. This function never proxies
 * requests through a server, so browser CORS restrictions still apply.
 */
export async function executeApiRequest(
  request: ApiRequestOptions,
  runtime: ApiRequestRuntime = {},
): Promise<ApiResponseData> {
  const url = normalizeRequestUrl(request.url);
  const { headers: parsedHeaders } = parseRawHeaders(request.headers);
  const bodyAllowed = methodAllowsBody(request.method);

  let headers: Headers;
  try {
    headers = new Headers();
    for (const header of parsedHeaders) headers.append(header.name, header.value);
  } catch {
    throw new ToolError('errors.invalidHeaderName');
  }

  const fetchImpl = runtime.fetchImpl ?? fetch;
  const started = performance.now();
  let response: Response;

  try {
    response = await fetchImpl(url, {
      method: request.method,
      headers,
      body: bodyAllowed && request.body.length > 0 ? request.body : undefined,
      redirect: 'follow',
      signal: runtime.signal,
    });
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new ToolError('errors.requestFailed', {
      message: error instanceof Error ? error.message : '',
    });
  }

  const { bytes, truncated } = await readResponseBodyWithLimit(response, MAX_RESPONSE_BYTES);
  const durationMs = performance.now() - started;
  const contentType = response.headers.get('content-type') ?? '';
  const rawBody = decodeUtf8(bytes);

  const responseHeaders: ParsedHeader[] = [];
  response.headers.forEach((value, name) => responseHeaders.push({ name, value }));

  return {
    status: response.status,
    statusText: response.statusText,
    headers: responseHeaders,
    body: formatResponseBody(contentType, rawBody),
    contentType,
    durationMs,
    sizeBytes: bytes.byteLength,
    truncated,
  };
}
