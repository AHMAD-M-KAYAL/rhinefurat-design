export function normalizeCountries(payload) {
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
      id: item?.id ?? item?.value ?? item?.country_id ?? null,
      name: item?.name ?? item?.label ?? item?.title ?? "",
    }))
    .filter((item) => item.id !== null && item.name);
}

export function normalizeJobTypes(payload) {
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
      value: item?.value ?? item?.id ?? item?.job_type ?? "",
      label: item?.label ?? item?.name ?? item?.title ?? "",
    }))
    .filter((item) => item.value && item.label);
}

export function normalizeExpertiseLevels(payload) {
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
      value: item?.value ?? item?.id ?? item?.expertise_level ?? "",
      label: item?.label ?? item?.name ?? item?.title ?? "",
    }))
    .filter((item) => item.value && item.label);
}

export function normalizeTechnology(item) {
  return {
    id: item?.id ?? item?.technology_id ?? item?.value ?? null,
    title: item?.title ?? item?.name ?? item?.label ?? "",
  };
}

export function toValue(value) {
  const numeric = Number(value);
  return Number.isNaN(numeric) ? value : numeric;
}

export function buildExpertisesPayload(
  selectedExpertiseIds = [],
  selectedTechnologies = {}
) {
  return selectedExpertiseIds.map((expertiseId) => {
    const technologies = (selectedTechnologies[expertiseId] || []).map(toValue);
    const payload = { expertise_id: toValue(expertiseId) };
    if (technologies.length > 0) {
      payload.technologies = technologies;
    }
    return payload;
  });
}
