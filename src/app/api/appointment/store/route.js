import { NextResponse } from "next/server";
import { proxyPost } from "@/app/api-client/api-proxy";
import { defaultLocale, locales } from "@/lib/i18n/config";

export const runtime = "nodejs";

function isAjaxRequest(request) {
  const requestedWith = (
    request.headers.get("x-requested-with") || ""
  ).toLowerCase();
  const accept = request.headers.get("accept") || "";

  return requestedWith === "xmlhttprequest" || accept.includes("application/json");
}

function isBrowserFormSubmission(request) {
  if (isAjaxRequest(request)) {
    return false;
  }

  const contentType = request.headers.get("content-type") || "";
  return (
    contentType.includes("application/x-www-form-urlencoded") ||
    contentType.includes("multipart/form-data")
  );
}

async function parseAppointmentRequestBody(request) {
  const contentType = request.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    const jsonBody = await request.json();
    return {
      comment: String(jsonBody?.comment ?? ""),
      date: String(jsonBody?.date ?? ""),
      duration: String(jsonBody?.duration ?? ""),
      bodyToken: String(jsonBody?.auth_token ?? ""),
    };
  }

  const formData = await request.formData();
  return {
    comment: String(formData.get("comment") ?? ""),
    date: String(formData.get("date") ?? ""),
    duration: String(formData.get("duration") ?? ""),
    bodyToken: String(formData.get("auth_token") ?? ""),
  };
}

function resolveAppointmentUrl(request) {
  const fallbackUrl = new URL("/appointment", request.url);
  const referer = request.headers.get("referer");

  if (!referer) {
    return fallbackUrl;
  }

  try {
    const refererUrl = new URL(referer);
    const requestUrl = new URL(request.url);
    const isSameOrigin = refererUrl.origin === requestUrl.origin;
    const isAppointmentPath = /\/appointment\/?$/.test(refererUrl.pathname);

    if (isSameOrigin && isAppointmentPath) {
      refererUrl.search = "";
      return refererUrl;
    }
  } catch (error) {
    // Ignore invalid referer values.
  }

  return fallbackUrl;
}

function resolveHomeUrl(request) {
  const fallbackUrl = new URL(`/${defaultLocale}`, request.url);
  const referer = request.headers.get("referer");

  if (!referer) {
    return fallbackUrl;
  }

  try {
    const refererUrl = new URL(referer);
    const requestUrl = new URL(request.url);
    const isSameOrigin = refererUrl.origin === requestUrl.origin;

    if (!isSameOrigin) {
      return fallbackUrl;
    }

    const pathnameParts = refererUrl.pathname.split("/").filter(Boolean);
    const refererLocale = pathnameParts[0];

    if (locales.includes(refererLocale)) {
      return new URL(`/${refererLocale}`, request.url);
    }
  } catch (error) {
    // Ignore invalid referer values.
  }

  return fallbackUrl;
}

function extractErrorMessage(payload) {
  if (typeof payload === "string") {
    return payload;
  }

  if (payload && typeof payload === "object") {
    return payload.message || payload.error || "";
  }

  return "";
}

function resolveAppointmentValidationMessage(status, message) {
  if (status === 422) {
    return "الرجاء ادخال بيانات صحيحة";
  }

  return message;
}

function logAppointmentPayload(payload, hasToken) {
  if (process.env.NODE_ENV === "production") {
    return;
  }

  console.log("[appointment/store] outbound payload:", {
    ...payload,
    hasToken,
  });
}

export async function POST(request) {
  const isFormSubmission = isBrowserFormSubmission(request);

  try {
    const { comment, date, duration, bodyToken } =
      await parseAppointmentRequestBody(request);
    const cookieToken = request.cookies?.get("auth_token")?.value || "";
    const authorizationHeader = request.headers.get("authorization");
    const token = bodyToken || cookieToken;

    if (!authorizationHeader && !token) {
      if (isFormSubmission) {
        const redirectUrl = resolveAppointmentUrl(request);
        redirectUrl.searchParams.set("appointment", "error");
        redirectUrl.searchParams.set("status", "401");
        redirectUrl.searchParams.set("message", "Unauthenticated");
        return NextResponse.redirect(redirectUrl, { status: 303 });
      }

      return NextResponse.json(
        { success: false, message: "Unauthenticated." },
        { status: 401 }
      );
    }

    const headers = new Headers();
    const acceptLanguage = request.headers.get("accept-language");

    if (acceptLanguage) {
      headers.set("accept-language", acceptLanguage);
    }

    headers.set("content-type", "application/json");
    headers.set("accept", "application/json");
    headers.set("x-requested-with", "XMLHttpRequest");

    if (authorizationHeader) {
      headers.set("authorization", authorizationHeader);
    } else if (token) {
      headers.set("authorization", `Bearer ${token}`);
    }

    const proxyRequest = new Request(request.url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        comment,
        date,
        duration,
      }),
    });

    logAppointmentPayload(
      {
        comment,
        date,
        duration,
      },
      Boolean(authorizationHeader || token)
    );

    const { status, payload, contentType } = await proxyPost(proxyRequest, "/api/appointment/store");

    if (isFormSubmission) {
      const redirectUrl = resolveAppointmentUrl(request);
      const message = resolveAppointmentValidationMessage(
        status,
        extractErrorMessage(payload)
      );
      const isSuccess = status >= 200 && status < 300;

      if (isSuccess) {
        const successUrl = resolveHomeUrl(request);
        successUrl.searchParams.set("appointment_notice", "success");
        return NextResponse.redirect(successUrl, { status: 303 });
      }

      redirectUrl.searchParams.set("appointment", "error");
      redirectUrl.searchParams.set("status", String(status));
      if (message) {
        redirectUrl.searchParams.set("message", message.slice(0, 120));
      }
      return NextResponse.redirect(redirectUrl, { status: 303 });
    }

    if (contentType.includes("application/json")) {
      return NextResponse.json(payload ?? {}, { status });
    }

    return new NextResponse(payload ?? "", {
      status,
      headers: { "content-type": contentType || "text/plain" },
    });
  } catch (error) {
    if (isFormSubmission) {
      const redirectUrl = resolveAppointmentUrl(request);
      redirectUrl.searchParams.set("appointment", "error");
      redirectUrl.searchParams.set("status", "502");
      return NextResponse.redirect(redirectUrl, { status: 303 });
    }

    return NextResponse.json(
      { success: false, message: error?.message || "Upstream error" },
      { status: 502 }
    );
  }
}
