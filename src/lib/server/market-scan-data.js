import { cache } from "react";
import { GET as getCountriesRoute } from "@/app/api/countries/route";
import { GET as getExpertiseLevelRoute } from "@/app/api/expertise-level/route";
import { GET as getExpertiseIndexNavRoute } from "@/app/api/expertise/index-nav/route";
import { normalizeCountries } from "@/lib/normalize/countries";
import { normalizeExpertiseLevels } from "@/lib/normalize/expertise-level";
import { normalizeExpertiseIndexNav } from "@/lib/normalize/expertise-index-nav";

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

export const getMarketScanFormData = cache(async (locale) => {
  const request = createApiRequest(locale);
  const [countriesResponse, expertiseLevelResponse, expertiseIndexResponse] =
    await Promise.all([
      getCountriesRoute(request),
      getExpertiseLevelRoute(request),
      getExpertiseIndexNavRoute(request),
    ]);

  const [countriesPayload, expertiseLevelPayload, expertiseIndexPayload] =
    await Promise.all([
      readJson(countriesResponse),
      readJson(expertiseLevelResponse),
      readJson(expertiseIndexResponse),
    ]);

  return {
    countries: normalizeCountries(countriesPayload),
    expertiseLevels: normalizeExpertiseLevels(expertiseLevelPayload),
    expertises: normalizeExpertiseIndexNav(expertiseIndexPayload).map((item) => ({
      id: item.id,
      title: item.title,
      technologies: item.technologies.map((technology) => ({
        id: technology.id,
        title: technology.title,
      })),
    })),
  };
});

