import { localApi } from "@/api-client/local-api";
import { getToken } from "@/lib/auth/auth-storage";
import { COMPANY_PROFILE_ENDPOINTS } from "@/lib/company/profile-constants";

function buildHeaders(locale, includeAuth = false) {
  const token = includeAuth ? getToken() : null;
  return {
    ...(locale ? { "Accept-Language": locale } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function buildJsonHeaders(locale, includeAuth = false) {
  return {
    ...buildHeaders(locale, includeAuth),
    Accept: "application/json",
  };
}

export async function fetchCompanyTypes(locale, signal) {
  const headers = buildHeaders(locale);
  return localApi.get(COMPANY_PROFILE_ENDPOINTS.companyTypes, { headers, signal });
}

export async function fetchCompanyCountries(locale, signal) {
  const headers = buildHeaders(locale);
  return localApi.get(COMPANY_PROFILE_ENDPOINTS.countries, { headers, signal });
}

export async function fetchCompanyProfile(locale, signal) {
  const headers = buildJsonHeaders(locale, true);
  return localApi.get(COMPANY_PROFILE_ENDPOINTS.showProfile, { headers, signal });
}

function buildCompanyPayload(values) {
  const rawCountryId = values?.country_id ?? "";
  const numericCountryId = Number(rawCountryId);
  const country_id = Number.isNaN(numericCountryId)
    ? rawCountryId
    : numericCountryId;

  const businessFieldValue =
    values?.busnesis_field ?? values?.business_field ?? "";

  const payload = {
    name: values?.name ?? "",
    type: values?.type ?? "",
    busnesis_field: businessFieldValue,
    description: values?.description ?? "",
    country_id,
    city: values?.city ?? "",
  };

  if (values?.website) {
    payload.website = values.website;
  }

  return payload;
}

export async function createCompanyProfile({ values, locale }) {
  const headers = buildJsonHeaders(locale, true);
  const payload = buildCompanyPayload(values);
  return localApi.post(COMPANY_PROFILE_ENDPOINTS.createProfile, payload, { headers });
}

export async function updateCompanyProfile({ values, locale }) {
  const headers = buildJsonHeaders(locale, true);
  const payload = buildCompanyPayload(values);
  return localApi.post(COMPANY_PROFILE_ENDPOINTS.updateProfile, payload, { headers });
}
