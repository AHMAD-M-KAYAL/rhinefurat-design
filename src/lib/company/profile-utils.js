import { normalizeCountries } from "@/lib/developer/profile-utils";

export { normalizeCountries };

export function normalizeCompanyTypes(payload) {
  const items = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload?.data?.data)
    ? payload.data.data
    : Array.isArray(payload?.data?.items)
    ? payload.data.items
    : Array.isArray(payload)
    ? payload
    : [];

  return items
    .map((item) => ({
      value: item?.value ?? item?.id ?? item?.type ?? "",
      label: item?.label ?? item?.name ?? item?.title ?? "",
    }))
    .filter((item) => item.value && item.label);
}

function normalizeInputValue(value) {
  if (value === undefined || value === null) {
    return "";
  }
  if (typeof value === "object") {
    return value?.id ?? value?.value ?? value?.key ?? "";
  }
  return value;
}

function resolveProfileSource(profile) {
  if (!profile || typeof profile !== "object") {
    return null;
  }

  const candidates = [
    profile?.company_profile,
    profile?.companyProfile,
    profile?.company,
    profile?.profile,
    profile?.data?.profile,
    profile?.data?.company,
    profile?.data?.data?.profile,
    profile?.data?.data?.company,
    profile?.data,
    profile,
  ];

  return (
    candidates.find(
      (candidate) =>
        candidate && typeof candidate === "object" && !Array.isArray(candidate)
    ) || null
  );
}

export function buildCompanyProfilePrefill(profile) {
  const source = resolveProfileSource(profile);
  if (!source) {
    return { values: {} };
  }

  const values = {
    name: normalizeInputValue(
      source?.name ?? source?.company_name ?? source?.title ?? profile?.name
    ),
    type: normalizeInputValue(
      source?.type ??
        source?.company_type ??
        source?.companyType ??
        source?.type_id ??
        source?.typeId
    ),
    busnesis_field: normalizeInputValue(
      source?.busnesis_field ??
        source?.business_field ??
        source?.businessField ??
        source?.industry
    ),
    description: normalizeInputValue(
      source?.description ?? source?.about ?? source?.summary
    ),
    website: normalizeInputValue(
      source?.website ?? source?.site ?? source?.url ?? source?.domain
    ),
    country_id: normalizeInputValue(
      source?.country_id ??
        source?.country?.id ??
        source?.countryId ??
        source?.country
    ),
    city: normalizeInputValue(source?.city ?? source?.location?.city),
  };

  return { values };
}
