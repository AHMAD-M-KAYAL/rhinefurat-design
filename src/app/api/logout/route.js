import { NextResponse } from "next/server";
import { proxyPost } from "@/app/api-client/api-proxy";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const { status, payload, contentType } = await proxyPost(request, "/api/logout");

    if (contentType.includes("application/json")) {
      const response = NextResponse.json(payload ?? {}, { status });
      response.cookies.set("auth_token", "", {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
        maxAge: 0,
      });
      return response;
    }

    const response = new NextResponse(payload ?? "", {
      status,
      headers: { "content-type": contentType || "text/plain" },
    });
    response.cookies.set("auth_token", "", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
      maxAge: 0,
    });
    return response;
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error?.message || "Upstream error" },
      { status: 502 }
    );
  }
}



