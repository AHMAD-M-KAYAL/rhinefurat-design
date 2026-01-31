import { getToken, isTokenExpired, logoutAndRedirect } from "./auth-storage";

export async function authFetch(input, init = {}) {
  const token = getToken();

  if (!token || isTokenExpired(token)) {
    logoutAndRedirect();
    throw new Error("Missing or expired token");
  }

  const headers = new Headers(init.headers || {});
  headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(input, {
    ...init,
    headers,
  });

  if (response.status === 401) {
    logoutAndRedirect();
    throw new Error("Unauthorized");
  }

  return response;
}

export async function authJson(input, init = {}) {
  const response = await authFetch(input, init);
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return response.json();
  }
  return response.text();
}
