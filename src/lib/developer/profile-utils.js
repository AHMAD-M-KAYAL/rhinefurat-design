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
    profile?.developer_profile,
    profile?.developerProfile,
    profile?.developer,
    profile?.profile,
    profile?.data?.profile,
    profile?.data?.developer,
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

export function buildDeveloperProfilePrefill(profile) {
  const source = resolveProfileSource(profile);
  if (!source) {
    return {
      values: {},
      selectedExpertiseIds: [],
      selectedTechnologies: {},
    };
  }

  const values = {
    first_name: normalizeInputValue(
      source?.first_name ?? source?.firstName ?? profile?.first_name
    ),
    last_name: normalizeInputValue(
      source?.last_name ?? source?.lastName ?? profile?.last_name
    ),
    job_title: normalizeInputValue(
      source?.job_title ?? source?.jobTitle ?? profile?.job_title
    ),
    expertise_level: normalizeInputValue(
      source?.expertise_level ??
        source?.expertiseLevel ??
        source?.expertise_level_id ??
        profile?.expertise_level
    ),
    country_id: normalizeInputValue(
      source?.country_id ??
        source?.country?.id ??
        source?.country ??
        source?.countryId ??
        profile?.country_id
    ),
    city: normalizeInputValue(source?.city ?? profile?.city),
    job_type: normalizeInputValue(
      source?.job_type ??
        source?.jobType ??
        source?.job_type_id ??
        profile?.job_type
    ),
    github: normalizeInputValue(
      source?.github ?? source?.github_url ?? source?.githubUrl
    ),
    linkedin: normalizeInputValue(
      source?.linkedin ?? source?.linkedin_url ?? source?.linkedinUrl
    ),
    portfolio: normalizeInputValue(
      source?.portfolio ??
        source?.portfolio_url ??
        source?.portfolioUrl ??
        source?.website
    ),
  };

  const rawExpertises = Array.isArray(source?.expertises)
    ? source.expertises
    : Array.isArray(source?.expertise)
    ? source.expertise
    : Array.isArray(profile?.expertises)
    ? profile.expertises
    : Array.isArray(profile?.expertise)
    ? profile.expertise
    : [];

  const selectedExpertiseIds = [];
  const selectedTechnologies = {};

  rawExpertises.forEach((item) => {
    if (!item) {
      return;
    }

    const expertiseId =
      item?.expertise_id ??
      item?.expertiseId ??
      item?.id ??
      item?.value ??
      item?.expertise?.id ??
      item?.expertise?.value ??
      (typeof item === "string" || typeof item === "number" ? item : null);

    if (expertiseId === null || expertiseId === undefined || expertiseId === "") {
      return;
    }

    const normalizedExpertiseId = toValue(expertiseId);
    if (!selectedExpertiseIds.includes(normalizedExpertiseId)) {
      selectedExpertiseIds.push(normalizedExpertiseId);
    }

    const technologies = Array.isArray(item?.technologies)
      ? item.technologies
      : Array.isArray(item?.technology)
      ? item.technology
      : Array.isArray(item?.techs)
      ? item.techs
      : [];

    const techIds = technologies
      .map((tech) =>
        tech?.technology_id ??
        tech?.technologyId ??
        tech?.id ??
        tech?.value ??
        (typeof tech === "string" || typeof tech === "number" ? tech : null)
      )
      .filter((techId) => techId !== null && techId !== undefined && techId !== "");

    if (techIds.length > 0) {
      selectedTechnologies[normalizedExpertiseId] = techIds.map(toValue);
    }
  });

  return { values, selectedExpertiseIds, selectedTechnologies };
}
