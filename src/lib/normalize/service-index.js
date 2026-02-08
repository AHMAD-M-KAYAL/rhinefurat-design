export function normalizeServiceIndex(response) {
  return response.data.data.map((item) => ({
    id: item.id,
    slug: item.slug,
    title: item.title,
  }));
}
