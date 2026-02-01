const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

if (!BASE_URL) {
  throw new Error("Missing NEXT_PUBLIC_API_BASE_URL");
}

function buildUrl(endpoint = "") {
  if (/^https?:\/\//i.test(endpoint)) {
    return endpoint;
  }

  const base = BASE_URL.replace(/\/+$/, "");
  const path = endpoint.replace(/^\/+/, "");

  return path ? `${base}/${path}` : base;
}

export async function proxyPost(request, endpoint) {
  const body = await request.json().catch(() => null);
  const headers = { "Content-Type": "application/json" };
  const acceptLanguage = request.headers.get("accept-language");
  const authorization = request.headers.get("authorization");

  if (acceptLanguage) {
    headers["Accept-Language"] = acceptLanguage;
  }

  if (authorization) {
    headers["Authorization"] = authorization;
  }

  const response = await fetch(buildUrl(endpoint), {
    method: "POST",
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const payload =
    response.status === 204 ? null : isJson ? await response.json() : await response.text();

  return { status: response.status, payload, contentType };
}

export async function proxyGet(request, endpoint) {
  const headers = {};
  const acceptLanguage = request.headers.get("accept-language");
  const authorization = request.headers.get("authorization");
  const accept = request.headers.get("accept");

  if (acceptLanguage) {
    headers["Accept-Language"] = acceptLanguage;
  }

  if (authorization) {
    headers["Authorization"] = authorization;
  }

  headers["Accept"] = accept || "application/json";

  const response = await fetch(buildUrl(endpoint), {
    method: "GET",
    headers,
  });

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const payload =
    response.status === 204 ? null : isJson ? await response.json() : await response.text();

  return { status: response.status, payload, contentType };
}
