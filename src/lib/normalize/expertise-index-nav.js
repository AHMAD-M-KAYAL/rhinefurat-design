export function normalizeExpertiseIndexNav(response) {
  const items = Array.isArray(response.data)
    ? response.data
    : Object.values(response.data || {});

  return items.map((item) => ({
    id: item.id,
    slug: item.slug,
    title: item.title,
    technologies: (Array.isArray(item.technology)
      ? item.technology
      : Object.values(item.technology || {})
    ).map((tech) => ({
      id: tech.id,
      slug: tech.slug,
      title: tech.title,
    })),
  }));
}
