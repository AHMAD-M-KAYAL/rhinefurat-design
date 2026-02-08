import { NextResponse } from "next/server";
import { proxyPost } from "@/app/api-client/api-proxy";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const formData = await request.formData();
    const headers = new Headers();
    const acceptLanguage = request.headers.get("accept-language");
    const authorization = request.headers.get("authorization");
    const formToken = String(formData.get("auth_token") ?? "");
    const cookieToken = request.cookies?.get("auth_token")?.value || "";

    if (acceptLanguage) {
      headers.set("accept-language", acceptLanguage);
    }

    headers.set("accept", "application/json");
    headers.set("x-requested-with", "XMLHttpRequest");

    if (authorization) {
      headers.set("authorization", authorization);
    } else if (formToken) {
      headers.set("authorization", `Bearer ${formToken}`);
    } else if (cookieToken) {
      headers.set("authorization", `Bearer ${cookieToken}`);
    }

    const proxyRequest = new Request(request.url, {
      method: "POST",
      headers,
      body: formData,
    });

    const { status, payload, contentType } = await proxyPost(
      proxyRequest,
      "/api/market-scan/store"
    );

    if (contentType.includes("application/json")) {
      return NextResponse.json(payload ?? {}, { status });
    }

    return new NextResponse(payload ?? "", {
      status,
      headers: { "content-type": contentType || "text/plain" },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error?.message || "Upstream error" },
      { status: 502 }
    );
  }
}

