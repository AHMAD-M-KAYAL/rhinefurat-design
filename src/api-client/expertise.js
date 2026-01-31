import { api } from "@/api-client/api";
import { getToken } from "@/lib/auth/auth-storage";

function extractArray(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (Array.isArray(payload?.data)) {
    return payload.data;
  }
  if (Array.isArray(payload?.data?.data)) {
    return payload.data.data;
  }
  if (Array.isArray(payload?.data?.items)) {
    return payload.data.items;
  }
  return [];
}

export async function fetchExpertiseNav(locale, signal, options = {}) {
  const includeAuth =
    typeof options === "boolean" ? options : Boolean(options?.withAuth);
  const token = includeAuth ? getToken() : null;
  const headers = {
    ...(locale ? { "Accept-Language": locale } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  const response = await api.get("/api/expertise/index-nav", { headers, signal });
  return extractArray(response);
}

export function normalizeExpertiseNav(items) {
  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .map((item) => ({
      ...item,
      id: item?.id ?? item?.expertise_id ?? item?.value ?? null,
      title: typeof item?.title === "string" ? item.title.trim() : "",
      technology: Array.isArray(item?.technology) ? item.technology : [],
    }))
    .filter((item) => item.title);
}

