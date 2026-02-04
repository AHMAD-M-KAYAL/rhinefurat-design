import { NextResponse } from "next/server";
import { proxyPost } from "@/app/api-client/api-proxy";

export const runtime = "nodejs";

function attachAuthCookie(response, token) {
  if (!token) {
    return response;
  }

  response.cookies.set("auth_token", token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
  });

  return response;
}

export async function POST(request) {
  try {
    const { status, payload, contentType } = await proxyPost(request, "/api/verify-otp");

    if (contentType.includes("application/json")) {
      const response = NextResponse.json(payload ?? {}, { status });
      if (status >= 200 && status < 300) {
        attachAuthCookie(response, payload.data.token);
      }
      return response;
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


