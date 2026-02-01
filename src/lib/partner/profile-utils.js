export function normalizeEntityTypes(payload) {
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
    profile?.partner_profile,
    profile?.partnerProfile,
    profile?.partner,
    profile?.profile,
    profile?.data?.profile,
    profile?.data?.partner,
    profile?.data?.data?.profile,
    profile?.data?.data?.partner,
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

export function buildPartnerProfilePrefill(profile) {
  const source = resolveProfileSource(profile);
  if (!source) {
    return { values: {} };
  }

  const values = {
    name: normalizeInputValue(
      source?.name ?? source?.partner_name ?? source?.title ?? profile?.name
    ),
    type: normalizeInputValue(
      source?.type ??
        source?.entity_type ??
        source?.entityType ??
        source?.type_id ??
        source?.typeId
    ),
    description: normalizeInputValue(
      source?.description ?? source?.about ?? source?.summary
    ),
    specialization: normalizeInputValue(
      source?.Specialization ??
        source?.specialization ??
        source?.speciality ??
        source?.focus
    ),
  };

  return { values };
}
