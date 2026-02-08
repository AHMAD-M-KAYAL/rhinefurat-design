import { NextResponse } from "next/server";
import { proxyGet } from "@/app/api-client/api-proxy";

export const runtime = "nodejs";

export async function GET(request, { params }) {
  try {
    const { slug } = await params;
    const { status, payload, contentType } = await proxyGet(
      request,
      `/api/service/show/${slug}`
    );

    if (contentType.includes("application/json")) {
      return NextResponse.json(payload, { status });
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
