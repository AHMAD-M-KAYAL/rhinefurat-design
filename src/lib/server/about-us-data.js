import { cache } from "react";
import { GET as getAboutUsShowRoute } from "@/app/api/about-us/show/route";
import { GET as getCompanyValuesIndexRoute } from "@/app/api/company_values/index/route";
import { GET as getWhyChooseUsIndexRoute } from "@/app/api/why-choose-us/index/route";
import { GET as getWorkTeamIndexRoute } from "@/app/api/work-team/index/route";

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

export const getAboutUsPageData = cache(async (locale) => {
  const request = createApiRequest(locale);
  const [
    aboutUsResponse,
    companyValuesResponse,
    whyChooseUsResponse,
    workTeamResponse,
  ] = await Promise.all([
    getAboutUsShowRoute(request),
    getCompanyValuesIndexRoute(request),
    getWhyChooseUsIndexRoute(request),
    getWorkTeamIndexRoute(request),
  ]);

  const [
    aboutUsPayload,
    companyValuesPayload,
    whyChooseUsPayload,
    workTeamPayload,
  ] = await Promise.all([
    readJson(aboutUsResponse),
    readJson(companyValuesResponse),
    readJson(whyChooseUsResponse),
    readJson(workTeamResponse),
  ]);

  return {
    aboutHero: aboutUsPayload.data,
    companyValues: companyValuesPayload.data,
    whyChooseUs: whyChooseUsPayload.data,
    workTeam: workTeamPayload.data,
  };
});
