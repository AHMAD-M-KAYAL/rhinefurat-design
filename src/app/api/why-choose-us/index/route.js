import { NextResponse } from "next/server";
import { proxyGet } from "@/app/api-client/api-proxy";
import { normalizeWhyChooseUs } from "@/lib/normalize/why-choose-us";

export const runtime = "nodejs";

export async function GET(request) {
  const { status, payload } = await proxyGet(request, "/api/why-choose-us/index");
  return NextResponse.json(
    { success: payload.success, data: normalizeWhyChooseUs(payload) },
    { status }
  );
}
