import { getToken } from "./auth-storage";

const JSON_HEADERS = { "Content-Type": "application/json" };

async function request(path, body, options = {}) {
  const headers = { ...JSON_HEADERS, ...(options.headers || {}) };
  const response = await fetch(path, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const payload = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === "string"
        ? payload
        : payload?.message || payload?.error || "Request failed";
    throw new Error(message);
  }

  return payload;
}

async function requestAllowError(path, body, options = {}) {
  const headers = { ...JSON_HEADERS, ...(options.headers || {}) };
  const response = await fetch(path, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const payload = isJson ? await response.json() : await response.text();

  return payload;
}

export function registerUser(payload) {
  return request("/api/register", payload);
}

export function loginUser(payload) {
  return requestAllowError("/api/login", payload);
}

export function verifyOtp(payload) {
  return requestAllowError("/api/verify-otp", payload);
}

export function resendOtp(payload) {
  return request("/api/resend-otp", payload);
}

export function logoutUser() {
  const token = getToken();
  const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
  return request("/api/logout", {}, { headers });
}
