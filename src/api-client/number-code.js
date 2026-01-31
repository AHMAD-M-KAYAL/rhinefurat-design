function extractNumberCodes(payload) {
  if (!payload) {
    return [];
  }

  const data = payload?.data?.data ?? payload?.data ?? payload;
  return Array.isArray(data) ? data : [];
}

export async function fetchNumberCodes(locale, signal) {
  const headers = {};
  if (locale) {
    headers["Accept-Language"] = locale;
  }
  headers["Accept"] = "application/json";

  const response = await fetch("/api/number-code", {
    method: "GET",
    headers,
    signal,
  });

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === "string"
        ? payload
        : payload?.message || payload?.error || "Failed to load number codes.";
    throw new Error(message);
  }

  return extractNumberCodes(payload);
}
