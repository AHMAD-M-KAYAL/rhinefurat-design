"use server";

import { cookies } from "next/headers";
import { POST as postMarketScanStoreRoute } from "@/app/api/market-scan/store/route";
import { getMarketScanFormData } from "@/lib/server/market-scan-data";

function getResponseMessage(payload) {
  if (typeof payload === "string") {
    return payload;
  }

  return payload?.message || payload?.error || "";
}

export async function loadMarketScanOptions(locale) {
  return getMarketScanFormData(locale);
}

export async function submitMarketScanRequest(payload) {
  const formData = new FormData();
  formData.set("comment", payload.comment);
  formData.set("auth_token", payload.auth_token);

  payload.info.forEach((item, index) => {
    formData.set(`info[${index}][expertise_id]`, String(item.expertise_id));
    if (item.technology_id) {
      formData.set(`info[${index}][technology_id]`, String(item.technology_id));
    }
    formData.set(`info[${index}][country_id]`, String(item.country_id));
    formData.set(`info[${index}][expertise_level]`, String(item.expertise_level));
    formData.set(`info[${index}][city]`, String(item.city));
    formData.set(`info[${index}][amount]`, String(item.amount));
  });

  const cookieStore = await cookies();
  const headers = new Headers();
  headers.set("accept-language", payload.locale);
  headers.set("accept", "application/json");

  if (payload.auth_token) {
    headers.set("authorization", `Bearer ${payload.auth_token}`);
  }

  const request = {
    url: "http://localhost/api/market-scan/store",
    headers,
    cookies: {
      get(name) {
        return cookieStore.get(name);
      },
    },
    formData: async () => formData,
  };

  const response = await postMarketScanStoreRoute(request);
  const contentType = response.headers.get("content-type") || "";
  const responsePayload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();
  const message = getResponseMessage(responsePayload);

  if (!response.ok) {
    return {
      success: false,
      status: response.status,
      message,
    };
  }

  return {
    success: true,
    status: response.status,
    message,
  };
}

