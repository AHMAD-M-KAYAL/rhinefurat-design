export function normalizeWorkTeam(response) {
  return response.data.map((item) => ({
    name: item.name,
    description: item.description,
    email: item.email,
    linkedin: item.linkedin,
    image: item.media[0]?.original_url,
  }));
}
