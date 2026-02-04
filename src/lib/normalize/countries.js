export function normalizeCountries(response) {
  const items = response.data.data;
  return items.map((item) => ({
    id: item.id,
    name: item.name,
  }));
}
