export function normalizeJobTypes(response) {
  const items = response.data;
  return items.map((item) => ({
    value: item.value,
    label: item.label,
  }));
}
