import { localApi } from "@/api-client/local-api";
import { getToken } from "@/lib/auth/auth-storage";
import { PARTNER_PROFILE_ENDPOINTS } from "@/lib/partner/profile-constants";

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

export async function fetchPartnerEntityTypes(locale, signal) {
  const headers = buildHeaders(locale);
  return localApi.get(PARTNER_PROFILE_ENDPOINTS.entityTypes, { headers, signal });
}

export async function fetchPartnerProfile(locale, signal) {
  const headers = buildJsonHeaders(locale, true);
  return localApi.get(PARTNER_PROFILE_ENDPOINTS.showProfile, { headers, signal });
}

function buildPartnerPayload(values) {
  const specializationValue =
    values?.Specialization ?? values?.specialization ?? "";
  return {
    name: values?.name ?? "",
    type: values?.type ?? "",
    description: values?.description ?? "",
    specialization: specializationValue,
    Specialization: specializationValue,
  };
}

export async function createPartnerProfile({ values, locale }) {
  const headers = buildJsonHeaders(locale, true);
  const payload = buildPartnerPayload(values);
  return localApi.post(PARTNER_PROFILE_ENDPOINTS.createProfile, payload, { headers });
}

export async function updatePartnerProfile({ values, locale }) {
  const headers = buildJsonHeaders(locale, true);
  const payload = buildPartnerPayload(values);
  return localApi.post(PARTNER_PROFILE_ENDPOINTS.updateProfile, payload, { headers });
}
