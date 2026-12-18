import { authClient } from "./auth-client";
import { API_BASE_URL } from "./env";

export class ApiError extends Error {
  constructor(message, status = 500, errors = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = Array.isArray(errors) ? errors : [];
  }
}

const TOKEN_CACHE_MS = 5 * 60 * 1000;

let cachedToken = null;
let cachedAt = 0;
let tokenRequest = null;

export function clearAccessTokenCache() {
  cachedToken = null;
  cachedAt = 0;
}

export async function getAccessToken({ forceRefresh = false } = {}) {
  if (!forceRefresh && cachedToken && Date.now() - cachedAt < TOKEN_CACHE_MS) {
    return cachedToken;
  }

  if (!forceRefresh && tokenRequest) {
    return tokenRequest;
  }

  tokenRequest = (async () => {
    const { data, error } = await authClient.token();

    if (error || !data?.token) {
      clearAccessTokenCache();
      const status = error?.status || error?.error?.status || 401;
      throw new ApiError("Your session has expired. Please sign in again.", status);
    }

    cachedToken = data.token;
    cachedAt = Date.now();
    return cachedToken;
  })();

  try {
    return await tokenRequest;
  } finally {
    tokenRequest = null;
  }
}

async function rawRequest(path, { method, body, token }) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  return { status: response.status, payload };
}

export async function apiFetch(path, { method = "GET", body, auth = true } = {}) {
  let token = null;

  if (auth) {
    token = await getAccessToken();
  }

  let { status, payload } = await rawRequest(path, { method, body, token });

  if (auth && status === 401) {
    try {
      const freshToken = await getAccessToken({ forceRefresh: true });
      const retry = await rawRequest(path, { method, body, token: freshToken });
      status = retry.status;
      payload = retry.payload;
    } catch {
      clearAccessTokenCache();
      throw new ApiError(payload?.message || "Your session has expired. Please sign in again.", 401);
    }
  }

  if (status >= 400) {
    throw new ApiError(
      payload?.message || "Request failed. Please try again.",
      status,
      payload?.errors ?? [],
    );
  }

  return payload;
}

async function rawUpload(path, formData, token, method = "POST") {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    credentials: "include",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  return { status: response.status, payload };
}

export async function apiUpload(path, formData, { auth = true, method = "POST" } = {}) {
  let token = null;

  if (auth) {
    token = await getAccessToken();
  }

  let { status, payload } = await rawUpload(path, formData, token, method);

  if (auth && status === 401) {
    try {
      const freshToken = await getAccessToken({ forceRefresh: true });
      const retry = await rawUpload(path, formData, freshToken, method);
      status = retry.status;
      payload = retry.payload;
    } catch {
      clearAccessTokenCache();
      throw new ApiError(payload?.message || "Your session has expired. Please sign in again.", 401);
    }
  }

  if (status >= 400) {
    throw new ApiError(
      payload?.message || "Upload failed. Please try again.",
      status,
      payload?.errors ?? [],
    );
  }

  return payload;
}
