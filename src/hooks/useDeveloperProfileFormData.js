import { useEffect, useState } from "react";
import {
  fetchDeveloperCountries,
  fetchDeveloperExpertiseLevels,
  fetchDeveloperJobTypes,
} from "@/api-client/developer-profile";
import { fetchExpertiseNav, normalizeExpertiseNav } from "@/api-client/expertise";
import {
  normalizeCountries,
  normalizeExpertiseLevels,
  normalizeJobTypes,
} from "@/lib/developer/profile-utils";

const formDataCache = new Map();
const inflightCache = new Map();

function cacheKey(locale) {
  return locale || "default";
}

async function fetchFormData(locale) {
  const key = cacheKey(locale);

  if (formDataCache.has(key)) {
    return formDataCache.get(key);
  }

  if (inflightCache.has(key)) {
    return inflightCache.get(key);
  }

  const promise = (async () => {
    const [countriesPayload, jobTypesPayload, expertiseLevelsPayload, expertisesPayload] =
      await Promise.all([
        fetchDeveloperCountries(locale),
        fetchDeveloperJobTypes(locale),
        fetchDeveloperExpertiseLevels(locale),
        fetchExpertiseNav(locale),
      ]);

    const data = {
      countries: normalizeCountries(countriesPayload),
      jobTypes: normalizeJobTypes(jobTypesPayload),
      expertiseLevels: normalizeExpertiseLevels(expertiseLevelsPayload),
      expertises: normalizeExpertiseNav(expertisesPayload),
    };

    formDataCache.set(key, data);
    inflightCache.delete(key);
    return data;
  })().catch((error) => {
    inflightCache.delete(key);
    throw error;
  });

  inflightCache.set(key, promise);
  return promise;
}

export default function useDeveloperProfileFormData(locale) {
  const [countries, setCountries] = useState([]);
  const [jobTypes, setJobTypes] = useState([]);
  const [expertiseLevels, setExpertiseLevels] = useState([]);
  const [expertises, setExpertises] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;
    async function loadFormData() {
      setIsLoading(true);
      setError("");

      try {
        const data = await fetchFormData(locale);
        if (!isActive) {
          return;
        }
        setCountries(data.countries);
        setJobTypes(data.jobTypes);
        setExpertiseLevels(data.expertiseLevels);
        setExpertises(data.expertises);
      } catch (loadError) {
        if (!isActive) {
          return;
        }
        setError(loadError?.message || "developer.profile.form.errors.load");
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadFormData();

    return () => {
      isActive = false;
    };
  }, [locale]);

  return {
    countries,
    jobTypes,
    expertiseLevels,
    expertises,
    isLoading,
    error,
  };
}
