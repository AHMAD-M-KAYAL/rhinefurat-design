import { NextResponse } from "next/server";

export const runtime = "nodejs";

function buildUrl(endpoint = "") {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!baseUrl) {
    throw new Error("Missing NEXT_PUBLIC_API_BASE_URL");
  }

  if (/^https?:\/\//i.test(endpoint)) {
    return endpoint;
  }

  const base = baseUrl.replace(/\/+$/, "");
  const path = endpoint.replace(/^\/+/, "");
  if (!path) {
    return base;
  }

  if (base.endsWith("/api") && path.startsWith("api/")) {
    return `${base}/${path.slice(4)}`;
  }

  return `${base}/${path}`;
}

export async function GET(request) {
  try {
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

    const response = await fetch(buildUrl("/api/developer/show"), {
      method: "GET",
      headers,
    });

    const responseContentType = response.headers.get("content-type") || "";
    const isJson = responseContentType.includes("application/json");
    const payload = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      if (isJson) {
        return NextResponse.json(payload ?? {}, { status: response.status });
      }
      return NextResponse.json(
        {
          success: false,
          status: response.status,
          message: payload || "Upstream error",
        },
        { status: response.status }
      );
    }

    if (isJson) {
      return NextResponse.json(payload ?? {}, { status: response.status });
    }

    return new NextResponse(payload ?? "", {
      status: response.status,
      headers: { "content-type": responseContentType || "text/plain" },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error?.message || "Upstream error" },
      { status: 502 }
    );
  }
}
