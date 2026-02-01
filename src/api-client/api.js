const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

if (!BASE_URL) {
  throw new Error("Missing NEXT_PUBLIC_API_BASE_URL");
}

export function buildApiUrl(endpoint = "") {
  if (/^https?:\/\//i.test(endpoint)) {
    return endpoint;
  }

  const base = BASE_URL.replace(/\/+$/, "");
  const path = endpoint.replace(/^\/+/, "");

  if (!path) {
    return base;
  }

  if (base.endsWith("/api") && path.startsWith("api/")) {
    return `${base}/${path.slice(4)}`;
  }

  return `${base}/${path}`;
}

import { resolveLocale } from "@/lib/auth/auth-storage";

function resolveAcceptLanguage() {
  if (typeof window === "undefined") {
    return "";
  }
  return resolveLocale(window.location.pathname || "");
}

async function request(endpoint, method, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (method === "GET" && !headers["Accept-Language"]) {
    const locale = resolveAcceptLanguage();
    if (locale) {
      headers["Accept-Language"] = locale;
    }
  }
  if (options.body) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(buildApiUrl(endpoint), {
    method,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  });

  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");

  const payload =
    res.status === 204
      ? null
      : isJson
      ? await res.json()
      : await res.text();

  if (!res.ok) {
    const message =
      typeof payload === "string"
        ? payload
        : payload?.message || payload?.error || "API Error";
    throw new Error(message);
  }

  return payload;
}

export const api = {
  get: (endpoint, options) => request(endpoint, "GET", options),
  post: (endpoint, body, options) =>
    request(endpoint, "POST", { ...options, body }),
  put: (endpoint, body, options) =>
    request(endpoint, "PUT", { ...options, body }),
  delete: (endpoint, options) => request(endpoint, "DELETE", options),
};
