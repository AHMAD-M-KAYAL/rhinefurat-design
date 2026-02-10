import { NextResponse } from "next/server";
import { proxyGet } from "@/app/api-client/api-proxy";
import { normalizeCompanyValues } from "@/lib/normalize/company-values";

export const runtime = "nodejs";

export async function GET(request) {
  const { status, payload } = await proxyGet(request, "/api/company_values/index");
  return NextResponse.json(
    { success: payload.success, data: normalizeCompanyValues(payload) },
    { status }
  );
}
