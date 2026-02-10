export function normalizeCompanyValues(response) {
  return response.data.data.map((item) => ({
    title: item.title,
    description: item.description,
    image: item.media[0]?.original_url,
  }));
}
