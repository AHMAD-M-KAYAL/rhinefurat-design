import { api } from "@/api-client/api";
import { getToken } from "@/lib/auth/auth-storage";
import { DEVELOPER_PROFILE_ENDPOINTS } from "@/lib/developer/profile-constants";
import { buildExpertisesPayload } from "@/lib/developer/profile-utils";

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

export async function fetchDeveloperCountries(locale, signal) {
  const headers = buildHeaders(locale);
  return api.get(DEVELOPER_PROFILE_ENDPOINTS.countries, { headers, signal });
}

export async function fetchDeveloperJobTypes(locale, signal) {
  const headers = buildHeaders(locale);
  return api.get(DEVELOPER_PROFILE_ENDPOINTS.jobTypes, { headers, signal });
}

export async function fetchDeveloperExpertiseLevels(locale, signal) {
  const headers = buildHeaders(locale);
  return api.get(DEVELOPER_PROFILE_ENDPOINTS.expertiseLevels, { headers, signal });
}

export async function fetchDeveloperProfile(locale, signal) {
  const headers = buildJsonHeaders(locale, true);
  const hasHeaders = Object.keys(headers).length > 0;

  const response = await fetch(DEVELOPER_PROFILE_ENDPOINTS.showProfile, {
    method: "GET",
    headers: hasHeaders ? headers : undefined,
    signal,
  });

  if (!response.ok) {
    const contentType = response.headers.get("content-type") || "";
    const payload = contentType.includes("application/json")
      ? await response.json()
      : await response.text();
    const message =
      typeof payload === "string"
        ? payload
        : payload?.message || payload?.error || "Failed to load profile.";
    throw new Error(message);
  }

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return response.json();
  }
  return response.text();
}

export async function deleteDeveloperProfile({ locale } = {}) {
  const headers = buildJsonHeaders(locale, true);
  const hasHeaders = Object.keys(headers).length > 0;

  const response = await fetch(DEVELOPER_PROFILE_ENDPOINTS.deleteProfile, {
    method: "DELETE",
    headers: hasHeaders ? headers : undefined,
  });

  if (!response.ok) {
    const contentType = response.headers.get("content-type") || "";
    const payload = contentType.includes("application/json")
      ? await response.json()
      : await response.text();
    const message =
      typeof payload === "string"
        ? payload
        : payload?.message || payload?.error || "Profile deletion failed.";
    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return response.json();
  }
  return response.text();
}

function buildDeveloperProfileFormData(
  values,
  selectedExpertiseIds,
  selectedTechnologies
) {
  const expertisesPayload = buildExpertisesPayload(
    selectedExpertiseIds,
    selectedTechnologies
  );

  const formData = new FormData();
  formData.append("first_name", values.first_name ?? "");
  formData.append("last_name", values.last_name ?? "");
  formData.append("job_title", values.job_title ?? "");
  formData.append("expertise_level", values.expertise_level ?? "");
  formData.append("country_id", values.country_id ?? "");
  formData.append("city", values.city ?? "");
  formData.append("job_type", values.job_type ?? "");
  formData.append("github", values.github || "");
  formData.append("linkedin", values.linkedin || "");
  formData.append("portfolio", values.portfolio || "");
  expertisesPayload.forEach((expertise, index) => {
    if (expertise?.expertise_id === undefined || expertise?.expertise_id === null) {
      return;
    }
    formData.append(
      `expertises[${index}][expertise_id]`,
      String(expertise.expertise_id)
    );
    if (Array.isArray(expertise.technologies)) {
      expertise.technologies.forEach((techId) => {
        if (techId === undefined || techId === null || techId === "") {
          return;
        }
        formData.append(`expertises[${index}][technologies][]`, String(techId));
      });
    }
  });

  const cvFile = values.cv?.[0];
  if (cvFile) {
    formData.append("pdf", cvFile);
  }

  return formData;
}

export async function createDeveloperProfile({
  values,
  selectedExpertiseIds,
  selectedTechnologies,
  locale,
}) {
  return submitDeveloperProfile(DEVELOPER_PROFILE_ENDPOINTS.createProfile, {
    values,
    selectedExpertiseIds,
    selectedTechnologies,
    locale,
    fallbackMessage: "Profile creation failed.",
  });
}

export async function updateDeveloperProfile({
  values,
  selectedExpertiseIds,
  selectedTechnologies,
  locale,
}) {
  return submitDeveloperProfile(DEVELOPER_PROFILE_ENDPOINTS.updateProfile, {
    values,
    selectedExpertiseIds,
    selectedTechnologies,
    locale,
    fallbackMessage: "Profile update failed.",
  });
}

async function submitDeveloperProfile(
  endpoint,
  {
    values,
    selectedExpertiseIds,
    selectedTechnologies,
    locale,
    fallbackMessage,
  }
) {
  const formData = buildDeveloperProfileFormData(
    values,
    selectedExpertiseIds,
    selectedTechnologies
  );

  const headers = buildHeaders(locale, true);
  const hasHeaders = Object.keys(headers).length > 0;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: hasHeaders ? headers : undefined,
    body: formData,
  });

  if (!response.ok) {
    const contentType = response.headers.get("content-type") || "";
    const payload = contentType.includes("application/json")
      ? await response.json()
      : await response.text();
    const message =
      typeof payload === "string"
        ? payload
        : payload?.message || payload?.error || fallbackMessage;
    throw new Error(message);
  }

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return response.json();
  }
  return response.text();
}
