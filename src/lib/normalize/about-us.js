export function normalizeAboutUs(response) {
  const item = response.data.data;

  return {
    title: item.title,
    description: item.description,
    image: item.media[0]?.original_url,
  };
}
