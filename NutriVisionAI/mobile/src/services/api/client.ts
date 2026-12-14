import {config} from '../../config/env';

/** Error thrown for any failed request. `status` 0 means no response (offline/timeout). */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  get isNetwork() {
    return this.status === 0;
  }

  /** Field errors from a 400 VALIDATION_ERROR, keyed by field path. */
  fieldErrors(): Record<string, string> {
    const out: Record<string, string> = {};
    if (Array.isArray(this.details)) {
      for (const d of this.details as Array<{path?: string; message?: string}>) {
        if (d.path && d.message && !out[d.path]) out[d.path] = d.message;
      }
    }
    return out;
  }
}

/**
 * The auth store plugs in here so the client can attach tokens and refresh
 * them without importing the store (avoids an import cycle).
 */
export interface AuthBridge {
  /** A non-expired access token, or null. */
  getAccessToken: () => string | null;
  /** Refreshes the session; resolves to a new access token or null if signed out. */
  refresh: () => Promise<string | null>;
}

let bridge: AuthBridge | null = null;
export function setAuthBridge(b: AuthBridge | null) {
  bridge = b;
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  /** Attach the access token (default true). */
  auth?: boolean;
  signal?: AbortSignal;
}

const AUTH_RETRY_CODES = new Set(['TOKEN_EXPIRED', 'TOKEN_INVALID', 'UNAUTHORIZED']);

async function send(path: string, opts: RequestOptions, token: string | null): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.requestTimeoutMs);
  const onAbort = () => controller.abort();
  opts.signal?.addEventListener('abort', onAbort);

  const headers: Record<string, string> = {Accept: 'application/json'};
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    return await fetch(`${config.apiUrl}${path}`, {
      method: opts.method ?? 'GET',
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      signal: controller.signal,
    });
  } catch {
    if (opts.signal?.aborted) throw new ApiError(0, 'ABORTED', 'Request cancelled');
    throw new ApiError(0, 'NETWORK_ERROR', "Can't reach NutriVision. Check your connection and try again.");
  } finally {
    clearTimeout(timer);
    opts.signal?.removeEventListener('abort', onAbort);
  }
}

async function parse<T>(res: Response): Promise<T> {
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  let data: unknown;
  try {
    data = text ? JSON.parse(text) : undefined;
  } catch {
    data = undefined;
  }
  if (res.ok) return data as T;

  const err = (data as {error?: {code?: string; message?: string; details?: unknown}} | undefined)?.error;
  throw new ApiError(
    res.status,
    err?.code ?? `HTTP_${res.status}`,
    err?.message ?? (res.status >= 500 ? 'Something went wrong on our side. Please try again.' : 'Request failed'),
    err?.details,
  );
}

/**
 * JSON request. With `auth`, a missing/expired access token is refreshed
 * first, and a 401 is retried once after refreshing.
 */
export async function apiRequest<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const useAuth = opts.auth !== false && bridge !== null;
  let token = useAuth ? bridge!.getAccessToken() : null;
  if (useAuth && !token) token = await bridge!.refresh();

  const res = await send(path, opts, token);
  if (useAuth && res.status === 401) {
    const body = await res
      .clone()
      .json()
      .catch(() => undefined);
    const code = (body as {error?: {code?: string}} | undefined)?.error?.code ?? '';
    if (AUTH_RETRY_CODES.has(code)) {
      const fresh = await bridge!.refresh();
      if (fresh) return parse<T>(await send(path, opts, fresh));
    }
  }
  return parse<T>(res);
}

export const api = {
  get: <T>(path: string, o?: Omit<RequestOptions, 'method' | 'body'>) => apiRequest<T>(path, {...o, method: 'GET'}),
  post: <T>(path: string, body?: unknown, o?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, {...o, method: 'POST', body}),
  patch: <T>(path: string, body?: unknown, o?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, {...o, method: 'PATCH', body}),
  del: <T>(path: string, o?: Omit<RequestOptions, 'method' | 'body'>) => apiRequest<T>(path, {...o, method: 'DELETE'}),
};

/** Human-readable message for any thrown value. */
export function errorMessage(e: unknown): string {
  if (e instanceof ApiError) return e.message;
  return 'Something went wrong. Please try again.';
}
