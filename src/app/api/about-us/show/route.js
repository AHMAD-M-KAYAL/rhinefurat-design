import { NextResponse } from "next/server";
import { proxyGet } from "@/app/api-client/api-proxy";
import { normalizeAboutUs } from "@/lib/normalize/about-us";

export const runtime = "nodejs";

export async function GET(request) {
  const { status, payload } = await proxyGet(request, "/api/about-us/show");
  return NextResponse.json(
    { success: payload.success, data: normalizeAboutUs(payload) },
    { status }
  );
}
