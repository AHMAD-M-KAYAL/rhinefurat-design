import { cache } from "react";
import { GET as getExpertiseIndexNavRoute } from "@/app/api/expertise/index-nav/route";
import { GET as getServiceIndexRoute } from "@/app/api/service/index/route";
import { GET as getServiceShowRoute } from "@/app/api/service/show/[slug]/route";
import { normalizeExpertiseIndexNav } from "@/lib/normalize/expertise-index-nav";
import { normalizeServiceIndex } from "@/lib/normalize/service-index";
import { normalizeServiceShow } from "@/lib/normalize/service-show";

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

export const getNavbarData = cache(async (locale) => {
  const request = createApiRequest(locale);
  const [expertiseResponse, serviceResponse] = await Promise.all([
    getExpertiseIndexNavRoute(request),
    getServiceIndexRoute(request),
  ]);
  const [expertisePayload, servicePayload] = await Promise.all([
    readJson(expertiseResponse),
    readJson(serviceResponse),
  ]);

  return {
    expertiseItems: normalizeExpertiseIndexNav(expertisePayload),
    serviceItems: normalizeServiceIndex(servicePayload),
  };
});

export const getServiceBySlug = cache(async (slug, locale) => {
  const request = createApiRequest(locale);
  const response = await getServiceShowRoute(request, {
    params: { slug },
  });
  const payload = await readJson(response);

  return normalizeServiceShow(payload);
});
