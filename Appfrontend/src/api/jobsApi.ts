import { NativeModules, Platform } from 'react-native';
import Constants from 'expo-constants';
import { JobPost } from '../types/job';

const REQUEST_TIMEOUT_MS = 20000;
const BACKEND_PORT = 8013;

function isPrivateLanIpv4(host: string): boolean {
  if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return false;
  if (host === '127.0.0.1' || host === '10.0.2.2' || host === '0.0.0.0') return false;
  return true;
}

function extractHost(uriOrHost?: string | null): string | null {
  if (!uriOrHost || typeof uriOrHost !== 'string') return null;
  const cleaned = uriOrHost.trim().replace(/^https?:\/\//i, '');
  const hostPort = cleaned.split('/')[0] || '';
  const host = hostPort.split(':')[0] || '';
  return host || null;
}

export function getDetectedDevHostUrl(): string | null {
  const candidates: (string | undefined | null)[] = [
    Constants.expoConfig?.hostUri,
    (Constants.manifest2 as { extra?: { expoGo?: { debuggerHost?: string } } } | null)
      ?.extra?.expoGo?.debuggerHost,
    (NativeModules as { SourceCode?: { scriptURL?: string } })?.SourceCode?.scriptURL,
  ];

  for (const candidate of candidates) {
    const host = extractHost(candidate);
    if (host && isPrivateLanIpv4(host)) {
      return `http://${host}:${BACKEND_PORT}`;
    }
  }
  return null;
}

export function getDefaultApiBaseUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
  if (envUrl) {
    return normalizeBaseUrl(envUrl);
  }
  const detectedLanUrl = getDetectedDevHostUrl();
  if (detectedLanUrl) {
    return detectedLanUrl;
  }
  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${BACKEND_PORT}`;
  }
  return `http://localhost:${BACKEND_PORT}`;
}

export function normalizeBaseUrl(url?: string | null, fallback = 'http://localhost:8013'): string {
  const raw = (url || fallback).trim().replace(/\/+$/, '');
  if (!raw) return fallback;
  if (!/^https?:\/\//i.test(raw)) {
    return `http://${raw}`;
  }
  return raw;
}

export function normalizePost(raw: Partial<JobPost> | null | undefined): JobPost {
  const expNumber = Number(raw?.exp);
  return {
    profile: typeof raw?.profile === 'string' && raw.profile.trim()
      ? raw.profile.trim()
      : 'Untitled Role',
    desc: typeof raw?.desc === 'string' ? raw.desc.trim() : '',
    exp: Number.isFinite(expNumber) && expNumber >= 0 ? Math.trunc(expNumber) : 0,
    techs: Array.isArray(raw?.techs)
      ? raw.techs
          .filter((t) => t !== null && t !== undefined)
          .map((t) => String(t).trim())
          .filter(Boolean)
      : [],
  };
}

export class ApiError extends Error {
  status: number | null;

  constructor(message: string, status: number | null = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit & { signal?: AbortSignal } = {}
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const externalSignal = options.signal;
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timeoutId);
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

async function parsePostsResponse(response: Response): Promise<JobPost[]> {
  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new ApiError(
      errorText || `Request failed with status ${response.status}`,
      response.status
    );
  }
  const data = await response.json();
  if (!Array.isArray(data)) {
    return [];
  }
  return data.map((item) => normalizePost(item));
}

/**
 * GET /allPosts — Fetch all job posts from the Spring Boot + MongoDB backend.
 */
export async function fetchAllPosts(
  baseUrl: string,
  signal?: AbortSignal
): Promise<JobPost[]> {
  const cleanBase = normalizeBaseUrl(baseUrl);
  const url = `${cleanBase}/allPosts`;
  try {
    const response = await fetchWithTimeout(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });
    return await parsePostsResponse(response);
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError' && signal?.aborted) {
      throw err;
    }
    if (err instanceof ApiError) throw err;
    throw new ApiError(
      `Unable to reach backend at ${cleanBase}. Check that Spring Boot is running on port 8013 and your device can reach it.`
    );
  }
}

/**
 * GET /posts/{text} — Full-text Atlas Search across techs, desc, and profile (limit 5, sorted by exp asc).
 */
export async function searchPosts(
  text: string,
  baseUrl: string,
  signal?: AbortSignal
): Promise<JobPost[]> {
  const query = text.trim();
  if (!query) {
    return fetchAllPosts(baseUrl, signal);
  }

  const cleanBase = normalizeBaseUrl(baseUrl);
  const url = `${cleanBase}/posts/${encodeURIComponent(query)}`;
  try {
    const response = await fetchWithTimeout(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });
    return await parsePostsResponse(response);
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError' && signal?.aborted) {
      throw err;
    }
    if (err instanceof ApiError) throw err;
    throw new ApiError(`Search failed while contacting ${cleanBase}.`);
  }
}

/**
 * POST /addPost — Create a new job post. Backend returns plain text ("Post added successfully!").
 */
export async function addPost(
  post: JobPost,
  baseUrl: string
): Promise<{ message: string; post: JobPost }> {
  const cleanBase = normalizeBaseUrl(baseUrl);
  const url = `${cleanBase}/addPost`;
  const payload = normalizePost(post);

  try {
    const response = await fetchWithTimeout(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/plain, application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new ApiError(
        errorText || `Failed to create job post (HTTP ${response.status})`,
        response.status
      );
    }

    const message = await response.text();
    return {
      message: message || 'Post added successfully!',
      post: payload,
    };
  } catch (err: unknown) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(`Could not submit job post to ${cleanBase}.`);
  }
}

/**
 * Probe GET /allPosts to verify backend reachability and measure round-trip latency.
 */
export async function testBackendConnection(baseUrl: string): Promise<{
  ok: boolean;
  count: number;
  latencyMs: number;
  error?: string;
}> {
  const started = Date.now();
  try {
    const posts = await fetchAllPosts(baseUrl);
    return {
      ok: true,
      count: posts.length,
      latencyMs: Date.now() - started,
    };
  } catch (err: unknown) {
    return {
      ok: false,
      count: 0,
      latencyMs: Date.now() - started,
      error: err instanceof Error ? err.message : 'Connection failed.',
    };
  }
}
