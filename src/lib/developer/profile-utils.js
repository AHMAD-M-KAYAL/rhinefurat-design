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
