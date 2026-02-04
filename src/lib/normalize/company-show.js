export function normalizeCompanyProfile(response) {
  const data = response.data.data;

  return {
    id: data.id,
    name: data.name,
    type: data.type,
    businessField: data.busnesis_field,
    website: data.website,
    description: data.description,
    countryId: data.country_id,
    countryName: data.country.name,
    city: data.city,
    user: {
      email: data.user.email,
      phone: data.user.phone_number,
      role: data.user.role,
    },
  };
}
