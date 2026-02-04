export function normalizePartnerProfile(response) {
  const data =
    response?.data?.data?.data ?? response?.data?.data ?? response?.data ?? response;
  const name =
    data?.name ?? data?.Name ?? response?.data?.data?.name ?? response?.data?.name;

  return {
    id: data.id,
    name,
    type: data.type,
    description: data.description,
    specialization: data.Specialization,
    countryName: data.country ? data.country.name : null,
    user: {
      email: data.user.email,
      phone: data.user.phone_number,
      role: data.user.role,
    },
  };
}
