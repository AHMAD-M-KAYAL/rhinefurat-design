import { NextResponse } from "next/server";
import { proxyPost } from "@/app/api-client/api-proxy";

export const runtime = "nodejs";

async function handleDelete(request) {
  try {
    const { status, payload, contentType } = await proxyPost(
      request,
      "/api/developer/delete"
    );

    if (status === 204) {
      return new NextResponse(null, { status: 204 });
    }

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

export async function DELETE(request) {
  return handleDelete(request);
}

export async function POST(request) {
  return handleDelete(request);
}
