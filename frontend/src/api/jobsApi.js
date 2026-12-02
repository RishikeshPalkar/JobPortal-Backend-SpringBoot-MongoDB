const STORAGE_KEY = 'jobportal_api_base_url';

export const DEFAULT_API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:8013';

/**
 * Normalize a base URL by trimming whitespace and removing trailing slashes.
 */
export function normalizeBaseUrl(url) {
  return (url || DEFAULT_API_BASE_URL).trim().replace(/\/+$/, '');
}

/**
 * Read the persisted backend API base URL (falls back to DEFAULT_API_BASE_URL).
 */
export function getApiBaseUrl() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? normalizeBaseUrl(saved) : normalizeBaseUrl(DEFAULT_API_BASE_URL);
  } catch {
    return normalizeBaseUrl(DEFAULT_API_BASE_URL);
  }
}

/**
 * Persist a custom backend API base URL in localStorage.
 */
export function setApiBaseUrl(url) {
  const normalized = normalizeBaseUrl(url);
  try {
    window.localStorage.setItem(STORAGE_KEY, normalized);
  } catch {
    // Ignore storage quota or private browsing errors
  }
  return normalized;
}

/**
 * Normalize a Post document returned by Spring Boot + MongoDB.
 */
export function normalizePost(raw) {
  const expNumber = Number(raw?.exp);
  return {
    profile: typeof raw?.profile === 'string' ? raw.profile.trim() : 'Untitled Role',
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
  constructor(message, status = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function handleJsonResponse(response) {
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
  return data.map(normalizePost);
}

/**
 * GET /allPosts — Fetch all job posts from the backend.
 */
export async function fetchAllPosts(baseUrl = getApiBaseUrl(), signal) {
  const url = `${normalizeBaseUrl(baseUrl)}/allPosts`;
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });
    return await handleJsonResponse(response);
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    if (err instanceof ApiError) throw err;
    throw new ApiError(
      `Unable to reach backend at ${normalizeBaseUrl(baseUrl)}. Ensure Spring Boot is running on port 8013.`
    );
  }
}

/**
 * GET /posts/{text} — Full-text Atlas Search across profile, desc, and techs.
 */
export async function searchPosts(text, baseUrl = getApiBaseUrl(), signal) {
  const query = text.trim();
  if (!query) {
    return fetchAllPosts(baseUrl, signal);
  }

  const url = `${normalizeBaseUrl(baseUrl)}/posts/${encodeURIComponent(query)}`;
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });
    return await handleJsonResponse(response);
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    if (err instanceof ApiError) throw err;
    throw new ApiError(
      `Search failed while contacting ${normalizeBaseUrl(baseUrl)}.`
    );
  }
}

/**
 * POST /addPost — Create a new job post. Backend returns plain text ("Post added successfully!").
 */
export async function addPost(post, baseUrl = getApiBaseUrl()) {
  const url = `${normalizeBaseUrl(baseUrl)}/addPost`;
  const payload = normalizePost(post);

  try {
    const response = await fetch(url, {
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
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(
      `Could not submit job post to ${normalizeBaseUrl(baseUrl)}.`
    );
  }
}
