const trimTrailingSlashes = (value) =>
  typeof value === "string" ? value.trim().replace(/\/+$/, "") : "";

const apiBaseFromEnv =
  trimTrailingSlashes(process.env.NEXT_PUBLIC_API_URL) ||
  trimTrailingSlashes(process.env.NEXT_PUBLIC_API_BASE_URL) ||
  "http://localhost:5000/api";

export const API_BASE_URL = apiBaseFromEnv;

const authBaseFromEnv = trimTrailingSlashes(process.env.NEXT_PUBLIC_AUTH_BASE_URL);

export const AUTH_BASE_URL =
  authBaseFromEnv ||
  (API_BASE_URL.endsWith("/auth") ? API_BASE_URL : `${API_BASE_URL}/auth`);
