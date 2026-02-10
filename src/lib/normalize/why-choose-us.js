export function normalizeWhyChooseUs(response) {
  return response.data.map((item) => ({
    title: item.title,
    description: item.description,
  }));
}
