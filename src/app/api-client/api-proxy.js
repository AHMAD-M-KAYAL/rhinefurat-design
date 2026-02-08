function resolveBaseUrl() {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!baseUrl) {
    throw new Error("Missing NEXT_PUBLIC_API_BASE_URL");
  }
  return baseUrl;
}

function buildUrl(endpoint = "") {
  const baseUrl = resolveBaseUrl();
  if (/^https?:\/\//i.test(endpoint)) {
    return endpoint;
  }

  const base = baseUrl.replace(/\/+$/, "");
  const path = endpoint.replace(/^\/+/, "");

  return path ? `${base}/${path}` : base;
}

export async function proxyPost(request, endpoint) {
  const bodyBuffer = await request.arrayBuffer().catch(() => null);
  const headers = {};
  const acceptLanguage = request.headers.get("accept-language");
  const authorization = request.headers.get("authorization");
  const cookieToken = request.cookies?.get("auth_token")?.value;
  const requestContentType = request.headers.get("content-type");

  if (acceptLanguage) {
    headers["Accept-Language"] = acceptLanguage;
  }

  if (authorization) {
    headers["Authorization"] = authorization;
  } else if (cookieToken) {
    headers["Authorization"] = `Bearer ${cookieToken}`;
  }

  if (requestContentType) {
    headers["Content-Type"] = requestContentType;
  }

  headers["Accept"] = "application/json";
  headers["X-Requested-With"] = "XMLHttpRequest";

  const response = await fetch(buildUrl(endpoint), {
    method: "POST",
    headers,
    body: bodyBuffer && bodyBuffer.byteLength > 0 ? bodyBuffer : undefined,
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
  const cookieToken = request.cookies?.get("auth_token")?.value;

  if (acceptLanguage) {
    headers["Accept-Language"] = acceptLanguage;
  }

  if (authorization) {
    headers["Authorization"] = authorization;
  } else if (cookieToken) {
    headers["Authorization"] = `Bearer ${cookieToken}`;
  }

  headers["Accept"] = "application/json";
  headers["X-Requested-With"] = "XMLHttpRequest";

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
