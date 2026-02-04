export function normalizeCompanyFormData(response) {
  return {
    countries: response.countries.map((country) => ({
      id: country.id,
      name: country.name,
    })),
    companyTypes: response.companyTypes.map((type) => ({
      value: type.value,
      label: type.label,
    })),
  };
}
