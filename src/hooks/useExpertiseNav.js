import { useQuery } from "@tanstack/react-query";
import { fetchExpertiseNav, normalizeExpertiseNav } from "@/api-client/expertise";

export default function useExpertiseNav(locale) {
  return useQuery({
    queryKey: ["expertise-nav", locale],
    queryFn: ({ signal }) => fetchExpertiseNav(locale, signal),
    select: normalizeExpertiseNav,
    enabled: Boolean(locale),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
}
