import { useEffect, useState } from "react";
import {
  fetchCompanyCountries,
  fetchCompanyTypes,
} from "@/api-client/company-profile";
import {
  normalizeCompanyTypes,
  normalizeCountries,
} from "@/lib/company/profile-utils";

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
    const [countriesPayload, typesPayload] = await Promise.all([
      fetchCompanyCountries(locale),
      fetchCompanyTypes(locale),
    ]);

    const data = {
      countries: normalizeCountries(countriesPayload),
      companyTypes: normalizeCompanyTypes(typesPayload),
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

export default function useCompanyProfileFormData(locale) {
  const [countries, setCountries] = useState([]);
  const [companyTypes, setCompanyTypes] = useState([]);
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
        setCompanyTypes(data.companyTypes);
      } catch (loadError) {
        if (!isActive) {
          return;
        }
        setError(loadError?.message || "company.profile.form.errors.load");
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
    companyTypes,
    isLoading,
    error,
  };
}
