export function normalizeExpertiseIndexNav(response) {
  const items = response.data;
  return items.map((item) => ({
    id: item.id,
    slug: item.slug,
    title: item.title,
    technologies: item.technology.map((tech) => ({
      id: tech.id,
      slug: tech.slug,
      title: tech.title,
    })),
  }));
}
