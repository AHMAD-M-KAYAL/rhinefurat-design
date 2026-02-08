import { cache } from "react";
import { GET as getMeetingDurationRoute } from "@/app/api/meeting-duration/route";
import { normalizeMeetingDuration } from "@/lib/normalize/meeting-duration";

function createApiRequest(locale) {
  const headers = new Headers();
  headers.set("accept-language", locale);
  headers.set("accept", "application/json");

  return {
    headers,
    cookies: {
      get() {
        return undefined;
      },
    },
  };
}

async function readJson(response) {
  if (!response.ok) {
    throw new Error("API route request failed.");
  }

  return response.json();
}

export const getMeetingDurationOptions = cache(async (locale) => {
  const response = await getMeetingDurationRoute(createApiRequest(locale));
  const payload = await readJson(response);
  return normalizeMeetingDuration(payload);
});
