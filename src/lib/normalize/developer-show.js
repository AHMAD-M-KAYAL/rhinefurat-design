export function normalizeDeveloperProfile(response) {
  const data = response.data.data;
  const firstMedia = data.media_files[0];

  return {
    id: data.id,
    firstName: data.first_name,
    lastName: data.last_name,
    jobTitle: data.job_title,
    expertiseLevel: data.expertise_level,
    jobType: data.job_type,
    countryId: data.country_id,
    countryName: data.country.name,
    city: data.city,
    github: data.github,
    linkedin: data.linkedin,
    portfolio: data.portfolio,
    cvUrl: firstMedia ? firstMedia.url : null,
    user: {
      email: data.user.email,
      phone: data.user.phone_number,
      role: data.user.role,
      isProfileComplete: data.user.is_profile_complete,
    },
  };
}
