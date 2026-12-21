export type HttpStatusLanguage = 'en' | 'zh-CN';

export interface HttpStatusEntry {
  code: number;
  name: string;
  description: Record<HttpStatusLanguage, string>;
}

/**
 * Common HTTP status codes with short explanations. The standard reason phrase
 * is kept in English; explanations are available in both interface languages.
 */
export const HTTP_STATUS_CODES: HttpStatusEntry[] = [
  { code: 100, name: 'Continue', description: { en: 'The client can continue sending the request body.', 'zh-CN': '客户端可以继续发送请求体。' } },
  { code: 101, name: 'Switching Protocols', description: { en: 'The server is switching to the protocol requested by the client.', 'zh-CN': '服务器正在切换到客户端请求的协议。' } },
  { code: 103, name: 'Early Hints', description: { en: 'The server sends provisional hints, typically for preloading resources.', 'zh-CN': '服务器返回早期提示，通常用于预加载资源。' } },
  { code: 200, name: 'OK', description: { en: 'The request succeeded.', 'zh-CN': '请求成功。' } },
  { code: 201, name: 'Created', description: { en: 'The request succeeded and a new resource was created.', 'zh-CN': '请求成功，并已创建新资源。' } },
  { code: 202, name: 'Accepted', description: { en: 'The request was accepted for processing, but processing is not finished.', 'zh-CN': '请求已被接受处理，但处理尚未完成。' } },
  { code: 203, name: 'Non-Authoritative Information', description: { en: 'The returned metadata came from a proxy or local copy, not the origin server.', 'zh-CN': '返回的元信息来自代理或本地副本，而非源服务器。' } },
  { code: 204, name: 'No Content', description: { en: 'The request succeeded and there is no response body to return.', 'zh-CN': '请求成功，但没有需要返回的响应体。' } },
  { code: 205, name: 'Reset Content', description: { en: 'The client should reset the document view that sent the request.', 'zh-CN': '客户端应重置发送请求的文档视图。' } },
  { code: 206, name: 'Partial Content', description: { en: 'Only part of the resource is returned, as requested by a Range header.', 'zh-CN': '根据 Range 请求头，仅返回资源的一部分。' } },
  { code: 300, name: 'Multiple Choices', description: { en: 'There are multiple possible responses for the request.', 'zh-CN': '请求存在多个可选的响应。' } },
  { code: 301, name: 'Moved Permanently', description: { en: 'The resource has permanently moved to a new URL.', 'zh-CN': '资源已永久移动到新的 URL。' } },
  { code: 302, name: 'Found', description: { en: 'The resource temporarily resides at a different URL.', 'zh-CN': '资源临时位于另一个 URL。' } },
  { code: 303, name: 'See Other', description: { en: 'The client should fetch another URL with a GET request.', 'zh-CN': '客户端应使用 GET 请求获取另一个 URL。' } },
  { code: 304, name: 'Not Modified', description: { en: 'The cached resource is still valid and no body is needed.', 'zh-CN': '缓存资源仍然有效，无需返回正文。' } },
  { code: 307, name: 'Temporary Redirect', description: { en: 'The resource temporarily moved; the request method must not change.', 'zh-CN': '资源临时移动，重定向时不能改变请求方法。' } },
  { code: 308, name: 'Permanent Redirect', description: { en: 'The resource permanently moved; the request method must not change.', 'zh-CN': '资源永久移动，重定向时不能改变请求方法。' } },
  { code: 400, name: 'Bad Request', description: { en: 'The server cannot process the request because the client sent invalid input.', 'zh-CN': '客户端发送的输入无效，服务器无法处理该请求。' } },
  { code: 401, name: 'Unauthorized', description: { en: 'Authentication is required, or the supplied credentials were rejected.', 'zh-CN': '需要身份验证，或提供的凭据被拒绝。' } },
  { code: 402, name: 'Payment Required', description: { en: 'Payment is required to access the resource. Reserved for future use.', 'zh-CN': '访问资源需要付费，目前为保留状态。' } },
  { code: 403, name: 'Forbidden', description: { en: 'The server understood the request but refuses to authorize it.', 'zh-CN': '服务器理解请求，但拒绝授权访问。' } },
  { code: 404, name: 'Not Found', description: { en: 'The requested resource could not be found.', 'zh-CN': '找不到请求的资源。' } },
  { code: 405, name: 'Method Not Allowed', description: { en: 'The resource does not support the HTTP method used.', 'zh-CN': '目标资源不支持所使用的 HTTP 方法。' } },
  { code: 406, name: 'Not Acceptable', description: { en: 'No representation acceptable to the client can be produced.', 'zh-CN': '无法生成符合客户端 Accept 要求的响应。' } },
  { code: 408, name: 'Request Timeout', description: { en: 'The server timed out waiting for the request.', 'zh-CN': '服务器等待请求时超时。' } },
  { code: 409, name: 'Conflict', description: { en: 'The request conflicts with the current state of the target resource.', 'zh-CN': '请求与目标资源的当前状态发生冲突。' } },
  { code: 410, name: 'Gone', description: { en: 'The target resource is no longer available and will not return.', 'zh-CN': '目标资源已不可用，且不会再返回。' } },
  { code: 411, name: 'Length Required', description: { en: 'The server requires a Content-Length header.', 'zh-CN': '服务器要求提供 Content-Length 请求头。' } },
  { code: 412, name: 'Precondition Failed', description: { en: 'A request precondition evaluated to false on the server.', 'zh-CN': '请求中的前置条件在服务器上不成立。' } },
  { code: 413, name: 'Content Too Large', description: { en: 'The request body is larger than the server is willing to process.', 'zh-CN': '请求体超过了服务器愿意处理的大小。' } },
  { code: 414, name: 'URI Too Long', description: { en: 'The request URI is longer than the server can handle.', 'zh-CN': '请求 URI 超过了服务器可处理的长度。' } },
  { code: 415, name: 'Unsupported Media Type', description: { en: 'The request payload format is not supported.', 'zh-CN': '请求负载的媒体类型不受支持。' } },
  { code: 416, name: 'Range Not Satisfiable', description: { en: 'The requested byte range cannot be satisfied.', 'zh-CN': '无法满足请求的字节范围。' } },
  { code: 418, name: "I'm a teapot", description: { en: 'An April Fools status code from RFC 2324; the server refuses to brew coffee.', 'zh-CN': '源自 RFC 2324 的愚人节状态码；服务器拒绝煮咖啡。' } },
  { code: 422, name: 'Unprocessable Content', description: { en: 'The request is well-formed but contains semantic errors.', 'zh-CN': '请求格式正确，但包含语义错误。' } },
  { code: 425, name: 'Too Early', description: { en: 'The server is not willing to risk processing a request that may be replayed.', 'zh-CN': '服务器不愿处理可能被重放的请求。' } },
  { code: 426, name: 'Upgrade Required', description: { en: 'The client must switch to a different protocol.', 'zh-CN': '客户端必须切换到其他协议。' } },
  { code: 428, name: 'Precondition Required', description: { en: 'The origin server requires a conditional request to prevent lost updates.', 'zh-CN': '源服务器要求使用条件请求，以避免更新丢失。' } },
  { code: 429, name: 'Too Many Requests', description: { en: 'The client has sent too many requests in a given time window.', 'zh-CN': '客户端在给定时间窗口内发送了过多请求。' } },
  { code: 431, name: 'Request Header Fields Too Large', description: { en: 'The request header fields are too large for the server to process.', 'zh-CN': '请求头字段过大，服务器无法处理。' } },
  { code: 451, name: 'Unavailable For Legal Reasons', description: { en: 'The resource is unavailable due to legal demands.', 'zh-CN': '由于法律要求，该资源不可用。' } },
  { code: 500, name: 'Internal Server Error', description: { en: 'The server encountered an unexpected condition.', 'zh-CN': '服务器遇到了未预期的情况。' } },
  { code: 501, name: 'Not Implemented', description: { en: 'The server does not support the functionality required by the request.', 'zh-CN': '服务器不支持请求所需的功能。' } },
  { code: 502, name: 'Bad Gateway', description: { en: 'A gateway or proxy received an invalid response from an upstream server.', 'zh-CN': '网关或代理从上游服务器收到了无效响应。' } },
  { code: 503, name: 'Service Unavailable', description: { en: 'The server is temporarily unavailable, often due to overload or maintenance.', 'zh-CN': '服务器暂时不可用，通常是由于过载或维护。' } },
  { code: 504, name: 'Gateway Timeout', description: { en: 'A gateway or proxy did not receive a timely response from upstream.', 'zh-CN': '网关或代理未及时收到上游服务器的响应。' } },
  { code: 505, name: 'HTTP Version Not Supported', description: { en: 'The HTTP protocol version used in the request is not supported.', 'zh-CN': '请求使用的 HTTP 协议版本不受支持。' } },
  { code: 507, name: 'Insufficient Storage', description: { en: 'The server cannot store the representation needed to complete the request.', 'zh-CN': '服务器无法存储完成请求所需的表示。' } },
  { code: 511, name: 'Network Authentication Required', description: { en: 'The client needs to authenticate to gain network access.', 'zh-CN': '客户端需要先完成网络认证才能上网。' } },
];
