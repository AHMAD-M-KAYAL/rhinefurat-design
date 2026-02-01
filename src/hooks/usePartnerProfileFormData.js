import { useEffect, useState } from "react";
import { fetchPartnerEntityTypes } from "@/api-client/partner-profile";
import { normalizeEntityTypes } from "@/lib/partner/profile-utils";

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
    const typesPayload = await fetchPartnerEntityTypes(locale);
    const data = {
      entityTypes: normalizeEntityTypes(typesPayload),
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

export default function usePartnerProfileFormData(locale) {
  const [entityTypes, setEntityTypes] = useState([]);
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
        setEntityTypes(data.entityTypes);
      } catch (loadError) {
        if (!isActive) {
          return;
        }
        setError(loadError?.message || "partner.profile.form.errors.load");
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
    entityTypes,
    isLoading,
    error,
  };
}
