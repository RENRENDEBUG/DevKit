import { lazy } from 'react';
import {
  Binary,
  Braces,
  CalendarClock,
  Clock,
  Code2,
  Database,
  FileCode,
  FileCode2,
  FileText,
  Fingerprint,
  GitCompare,
  Globe,
  Hash,
  ImageDown,
  ImageUp,
  KeyRound,
  Languages,
  Link,
  ListTree,
  LockKeyhole,
  Minimize2,
  Network,
  Paintbrush,
  Pipette,
  Radar,
  Regex,
  Ruler,
  Send,
  ShieldCheck,
  Timer,
} from 'lucide-react';
import type { CategoryId, ToolDefinition } from './types';

// Fallback for tools registered with `status: 'planned'`. All 30 shipped tools
// now provide their own lazy-loaded component and status `stable`.
const ComingSoon = lazy(() => import('@/components/tools/ComingSoon'));

// JSON & Data
const JsonFormatter = lazy(() =>
  import('./json/JsonFormatter').then((module) => ({ default: module.JsonFormatter })),
);
const JsonValidator = lazy(() =>
  import('./json/JsonValidator').then((module) => ({ default: module.JsonValidator })),
);
const JsonMinifier = lazy(() =>
  import('./json/JsonMinifier').then((module) => ({ default: module.JsonMinifier })),
);
const JsonDiff = lazy(() =>
  import('./json/JsonDiff').then((module) => ({ default: module.JsonDiff })),
);
const YamlConverter = lazy(() =>
  import('./json/YamlConverter').then((module) => ({ default: module.YamlConverter })),
);

// Encoding & Decoding
const Base64Tool = lazy(() =>
  import('./encoding/Base64Tool').then((module) => ({ default: module.Base64Tool })),
);
const UrlEncoder = lazy(() =>
  import('./encoding/UrlEncoder').then((module) => ({ default: module.UrlEncoder })),
);
const HtmlEntities = lazy(() =>
  import('./encoding/HtmlEntities').then((module) => ({ default: module.HtmlEntities })),
);
const UnicodeConverter = lazy(() =>
  import('./encoding/UnicodeConverter').then((module) => ({ default: module.UnicodeConverter })),
);
const JwtDecoder = lazy(() =>
  import('./encoding/JwtDecoder').then((module) => ({ default: module.JwtDecoder })),
);

// Developer Utilities
const UuidGenerator = lazy(() =>
  import('./developer/UuidGenerator').then((module) => ({ default: module.UuidGenerator })),
);
const RegexTester = lazy(() =>
  import('./developer/RegexTester').then((module) => ({ default: module.RegexTester })),
);
const SqlFormatter = lazy(() =>
  import('./developer/SqlFormatter').then((module) => ({ default: module.SqlFormatter })),
);
const JsFormatter = lazy(() =>
  import('./developer/JsFormatter').then((module) => ({ default: module.JsFormatter })),
);
const CssFormatter = lazy(() =>
  import('./developer/CssFormatter').then((module) => ({ default: module.CssFormatter })),
);

// Time & Numbers
const TimestampConverter = lazy(() =>
  import('./time/TimestampConverter').then((module) => ({ default: module.TimestampConverter })),
);
const UnixTime = lazy(() =>
  import('./time/UnixTime').then((module) => ({ default: module.UnixTime })),
);
const NumberBaseConverter = lazy(() =>
  import('./time/NumberBaseConverter').then((module) => ({
    default: module.NumberBaseConverter,
  })),
);
const ByteConverter = lazy(() =>
  import('./time/ByteConverter').then((module) => ({ default: module.ByteConverter })),
);
const CronParser = lazy(() =>
  import('./time/CronParser').then((module) => ({ default: module.CronParser })),
);

// Network & APIs
const HttpStatusLookup = lazy(() =>
  import('./network/HttpStatusLookup').then((module) => ({ default: module.HttpStatusLookup })),
);
const ApiTester = lazy(() =>
  import('./network/ApiTester').then((module) => ({ default: module.ApiTester })),
);
const HttpHeaderParser = lazy(() =>
  import('./network/HttpHeaderParser').then((module) => ({ default: module.HttpHeaderParser })),
);
const DnsLookup = lazy(() =>
  import('./network/DnsLookup').then((module) => ({ default: module.DnsLookup })),
);
const IpCalculator = lazy(() =>
  import('./network/IpCalculator').then((module) => ({ default: module.IpCalculator })),
);

// Images & More
const ImageCompressor = lazy(() =>
  import('./media/ImageCompressor').then((module) => ({ default: module.ImageCompressor })),
);
const ImageToBase64 = lazy(() =>
  import('./media/ImageToBase64').then((module) => ({ default: module.ImageToBase64 })),
);
const HashGenerator = lazy(() =>
  import('./media/HashGenerator').then((module) => ({ default: module.HashGenerator })),
);
const MarkdownPreview = lazy(() =>
  import('./media/MarkdownPreview').then((module) => ({ default: module.MarkdownPreview })),
);
const ColorConverter = lazy(() =>
  import('./media/ColorConverter').then((module) => ({ default: module.ColorConverter })),
);

interface ToolSeed extends Omit<ToolDefinition, 'path' | 'component' | 'status'> {
  path?: string;
  component?: ToolDefinition['component'];
  status?: ToolDefinition['status'];
}

function defineTool(seed: ToolSeed): ToolDefinition {
  return {
    ...seed,
    path: seed.path ?? `/tools/${seed.id}`,
    component: seed.component ?? ComingSoon,
    status: seed.status ?? 'planned',
  };
}

/**
 * The single source of truth for every tool.
 * Home, search, category navigation, sidebar and the router all read this list.
 */
export const tools: ToolDefinition[] = [
  // JSON & Data
  defineTool({
    id: 'json-formatter',
    name: 'JSON Formatter',
    description: 'Format, indent and validate JSON with clear error positions.',
    category: 'json',
    keywords: ['json', 'format', 'formatter', 'beautify', 'pretty print', 'indent', '格式化'],
    icon: Braces,
    privacy: 'local',
    component: JsonFormatter,
    status: 'stable',
  }),
  defineTool({
    id: 'json-validator',
    name: 'JSON Validator',
    description: 'Validate JSON syntax and get precise line and column errors.',
    category: 'json',
    keywords: ['json', 'validate', 'validator', 'syntax', 'check', 'lint', '校验'],
    icon: ShieldCheck,
    privacy: 'local',
    component: JsonValidator,
    status: 'stable',
  }),
  defineTool({
    id: 'json-minifier',
    name: 'JSON Minifier',
    description: 'Remove whitespace from JSON to reduce payload size.',
    category: 'json',
    keywords: ['json', 'minify', 'minifier', 'compress', 'compact', 'whitespace', '压缩'],
    icon: Minimize2,
    privacy: 'local',
    component: JsonMinifier,
    status: 'stable',
  }),
  defineTool({
    id: 'json-diff',
    name: 'JSON Diff',
    description: 'Compare two JSON documents and highlight every change.',
    category: 'json',
    keywords: ['json', 'diff', 'compare', 'difference', 'merge', '对比'],
    icon: GitCompare,
    privacy: 'local',
    component: JsonDiff,
    status: 'stable',
  }),
  defineTool({
    id: 'yaml-converter',
    name: 'YAML Converter',
    description: 'Convert between YAML and JSON in either direction.',
    category: 'json',
    keywords: ['yaml', 'yml', 'json', 'convert', 'converter', 'transform', '转换'],
    icon: FileCode2,
    privacy: 'local',
    component: YamlConverter,
    status: 'stable',
  }),

  // Encoding & Decoding
  defineTool({
    id: 'base64',
    name: 'Base64 Encoder / Decoder',
    description: 'Encode and decode UTF-8 text with Base64, entirely in your browser.',
    category: 'encoding',
    keywords: ['base64', 'encode', 'decode', 'base64url', 'text', '编码'],
    icon: Binary,
    privacy: 'local',
    component: Base64Tool,
    status: 'stable',
  }),
  defineTool({
    id: 'url-encoder',
    name: 'URL Encoder / Decoder',
    description: 'Percent-encode and decode URLs and query components.',
    category: 'encoding',
    keywords: ['url', 'uri', 'percent', 'encode', 'decode', 'query', '编码'],
    icon: Link,
    privacy: 'local',
    component: UrlEncoder,
    status: 'stable',
  }),
  defineTool({
    id: 'html-entities',
    name: 'HTML Entity Converter',
    description: 'Escape or unescape HTML entities safely.',
    category: 'encoding',
    keywords: ['html', 'entity', 'entities', 'escape', 'unescape', 'encode', 'decode', '转义'],
    icon: Code2,
    privacy: 'local',
    component: HtmlEntities,
    status: 'stable',
  }),
  defineTool({
    id: 'unicode-converter',
    name: 'Unicode Converter',
    description: 'Convert text to Unicode escape sequences and back.',
    category: 'encoding',
    keywords: ['unicode', 'escape', 'unescape', 'codepoint', 'utf', 'text', '转义'],
    icon: Languages,
    privacy: 'local',
    component: UnicodeConverter,
    status: 'stable',
  }),
  defineTool({
    id: 'jwt-decoder',
    name: 'JWT Decoder',
    description: 'Inspect JWT header and payload claims. Decoding is not signature verification.',
    category: 'encoding',
    keywords: ['jwt', 'json web token', 'decode', 'header', 'payload', 'claims', 'token', '令牌'],
    icon: KeyRound,
    privacy: 'local',
    component: JwtDecoder,
    status: 'stable',
  }),

  // Developer Utilities
  defineTool({
    id: 'uuid-generator',
    name: 'UUID Generator',
    description: 'Generate cryptographically strong UUID v4 values in batches.',
    category: 'developer',
    keywords: ['uuid', 'guid', 'v4', 'random', 'identifier', 'id', '生成'],
    icon: Fingerprint,
    privacy: 'local',
    component: UuidGenerator,
    status: 'stable',
  }),
  defineTool({
    id: 'regex-tester',
    name: 'Regex Tester',
    description: 'Test regular expressions with matches, groups and positions.',
    category: 'developer',
    keywords: ['regex', 'regexp', 'regular expression', 'pattern', 'match', 'test', '正则'],
    icon: Regex,
    privacy: 'local',
    component: RegexTester,
    status: 'stable',
  }),
  defineTool({
    id: 'sql-formatter',
    name: 'SQL Formatter',
    description: 'Format SQL queries with configurable keyword case and indentation.',
    category: 'developer',
    keywords: ['sql', 'format', 'formatter', 'query', 'database', 'beautify', '格式化'],
    icon: Database,
    privacy: 'local',
    component: SqlFormatter,
    status: 'stable',
  }),
  defineTool({
    id: 'js-formatter',
    name: 'JavaScript Formatter',
    description: 'Format JavaScript with Prettier in your browser.',
    category: 'developer',
    keywords: ['javascript', 'js', 'format', 'formatter', 'prettier', 'beautify', '代码'],
    icon: FileCode,
    privacy: 'local',
    component: JsFormatter,
    status: 'stable',
  }),
  defineTool({
    id: 'css-formatter',
    name: 'CSS Formatter',
    description: 'Beautify CSS for readability.',
    category: 'developer',
    keywords: ['css', 'format', 'formatter', 'beautify', 'style', 'stylesheet', '样式'],
    icon: Paintbrush,
    privacy: 'local',
    component: CssFormatter,
    status: 'stable',
  }),

  // Time & Numbers
  defineTool({
    id: 'timestamp-converter',
    name: 'Timestamp Converter',
    description: 'Convert between Unix timestamps and human-readable dates.',
    category: 'time',
    keywords: ['timestamp', 'unix', 'epoch', 'date', 'time', 'convert', '时间戳'],
    icon: Clock,
    privacy: 'local',
    component: TimestampConverter,
    status: 'stable',
  }),
  defineTool({
    id: 'unix-time',
    name: 'Unix Time',
    description: 'View the current Unix time in seconds and milliseconds.',
    category: 'time',
    keywords: ['unix', 'time', 'epoch', 'now', 'clock', 'timestamp', '当前时间'],
    icon: Timer,
    privacy: 'local',
    component: UnixTime,
    status: 'stable',
  }),
  defineTool({
    id: 'number-base',
    name: 'Number Base Converter',
    description: 'Convert integers between binary, octal, decimal, hex and any base from 2 to 36.',
    category: 'time',
    keywords: ['number', 'base', 'radix', 'binary', 'octal', 'decimal', 'hex', '进制'],
    icon: Hash,
    privacy: 'local',
    component: NumberBaseConverter,
    status: 'stable',
  }),
  defineTool({
    id: 'byte-converter',
    name: 'Byte Converter',
    description: 'Convert between bytes, KB, MB, GB and binary units.',
    category: 'time',
    keywords: ['byte', 'bytes', 'kb', 'mb', 'gb', 'kib', 'mib', 'size', 'convert', '字节'],
    icon: Ruler,
    privacy: 'local',
    component: ByteConverter,
    status: 'stable',
  }),
  defineTool({
    id: 'cron-parser',
    name: 'Cron Parser',
    description: 'Explain cron expressions and preview upcoming run times.',
    category: 'time',
    keywords: ['cron', 'crontab', 'schedule', 'parser', 'expression', 'next run', '定时'],
    icon: CalendarClock,
    privacy: 'local',
    component: CronParser,
    status: 'stable',
  }),

  // Network & APIs
  defineTool({
    id: 'http-status',
    name: 'HTTP Status Lookup',
    description: 'Look up HTTP status codes by number or keyword.',
    category: 'network',
    keywords: ['http', 'status', 'code', 'response', 'lookup', '200', '404', '状态码'],
    icon: Globe,
    privacy: 'local',
    component: HttpStatusLookup,
    status: 'stable',
  }),
  defineTool({
    id: 'api-tester',
    name: 'API Tester',
    description: 'Send HTTP requests and inspect responses. Browser CORS rules still apply.',
    category: 'network',
    keywords: ['api', 'http', 'request', 'fetch', 'rest', 'tester', 'cors', '接口'],
    icon: Send,
    privacy: 'browser-network',
    component: ApiTester,
    status: 'stable',
  }),
  defineTool({
    id: 'http-header-parser',
    name: 'HTTP Header Parser',
    description: 'Parse raw HTTP headers into a readable table.',
    category: 'network',
    keywords: ['http', 'header', 'headers', 'parse', 'request', 'response', '头部'],
    icon: ListTree,
    privacy: 'local',
    component: HttpHeaderParser,
    status: 'stable',
  }),
  defineTool({
    id: 'dns-lookup',
    name: 'DNS Lookup',
    description: 'Query DNS records via DNS-over-HTTPS. Queries are sent to the selected provider.',
    category: 'network',
    keywords: ['dns', 'lookup', 'resolve', 'a', 'aaaa', 'mx', 'txt', 'cname', '域名'],
    icon: Radar,
    privacy: 'doh',
    component: DnsLookup,
    status: 'stable',
  }),
  defineTool({
    id: 'ip-calculator',
    name: 'IP Calculator',
    description: 'Calculate network, broadcast, mask and host ranges from an IPv4 CIDR block.',
    category: 'network',
    keywords: ['ip', 'ipv4', 'cidr', 'subnet', 'netmask', 'network', 'calculator', '子网'],
    icon: Network,
    privacy: 'local',
    component: IpCalculator,
    status: 'stable',
  }),

  // Images & More
  defineTool({
    id: 'image-compressor',
    name: 'Image Compressor',
    description: 'Compress JPEG, PNG and WebP images locally with adjustable quality.',
    category: 'media',
    keywords: ['image', 'compress', 'jpeg', 'jpg', 'png', 'webp', 'optimize', '图片'],
    icon: ImageDown,
    privacy: 'local',
    component: ImageCompressor,
    status: 'stable',
  }),
  defineTool({
    id: 'image-to-base64',
    name: 'Image to Base64',
    description: 'Convert an image file to a Base64 data URL.',
    category: 'media',
    keywords: ['image', 'base64', 'data url', 'convert', 'encode', 'picture', '图片'],
    icon: ImageUp,
    privacy: 'local',
    component: ImageToBase64,
    status: 'stable',
  }),
  defineTool({
    id: 'hash-generator',
    name: 'Hash Generator',
    description: 'Generate MD5, SHA-1, SHA-256, SHA-384 and SHA-512 hashes.',
    category: 'media',
    keywords: ['hash', 'md5', 'sha1', 'sha256', 'sha512', 'checksum', 'digest', '哈希'],
    icon: LockKeyhole,
    privacy: 'local',
    component: HashGenerator,
    status: 'stable',
  }),
  defineTool({
    id: 'markdown-preview',
    name: 'Markdown Preview',
    description: 'Render Markdown safely with GitHub-flavored syntax.',
    category: 'media',
    keywords: ['markdown', 'md', 'preview', 'render', 'gfm', 'readme', '预览'],
    icon: FileText,
    privacy: 'local',
    component: MarkdownPreview,
    status: 'stable',
  }),
  defineTool({
    id: 'color-converter',
    name: 'Color Converter',
    description: 'Convert colors between HEX, RGB, HSL and HSV.',
    category: 'media',
    keywords: ['color', 'colour', 'hex', 'rgb', 'hsl', 'hsv', 'converter', '颜色'],
    icon: Pipette,
    privacy: 'local',
    component: ColorConverter,
    status: 'stable',
  }),
];

export const toolMap: ReadonlyMap<string, ToolDefinition> = new Map(
  tools.map((tool) => [tool.id, tool]),
);

export function isKnownToolId(id: string): boolean {
  return toolMap.has(id);
}

export function getToolById(id: string | undefined | null): ToolDefinition | undefined {
  if (!id) return undefined;
  return toolMap.get(id);
}

export function getToolsByCategory(category: CategoryId): ToolDefinition[] {
  return tools.filter((tool) => tool.category === category);
}
