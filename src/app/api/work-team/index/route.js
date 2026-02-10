import { NextResponse } from "next/server";
import { proxyGet } from "@/app/api-client/api-proxy";
import { normalizeWorkTeam } from "@/lib/normalize/work-team";

export const runtime = "nodejs";

export async function GET(request) {
  const { status, payload } = await proxyGet(request, "/api/work-team/index");
  return NextResponse.json(
    { success: payload.success, data: normalizeWorkTeam(payload) },
    { status }
  );
}
