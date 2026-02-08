"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getStoredProfileComplete,
  getStoredRole,
  getToken,
} from "@/lib/auth/auth-storage";
import MarketScanForm from "@/components/market-scan/MarketScanForm";
import { normalizeCountries } from "@/lib/normalize/countries";
import { normalizeExpertiseLevels } from "@/lib/normalize/expertise-level";
import { normalizeExpertiseIndexNav } from "@/lib/normalize/expertise-index-nav";

function createDeveloperItem() {
  return {
    expertise_id: "",
    technology_id: "",
    country_id: "",
    expertise_level: "",
    city: "",
    amount: "1",
  };
}

function isMarketScanRole(role) {
  return role === "company" || role === "partner";
}

function resolveCompletionPath(locale, role) {
  if (role === "company") {
    return `/${locale}/complete-profile`;
  }

  if (role === "partner") {
    return `/${locale}/partner/create-profile`;
  }

  if (role === "developer") {
    return `/${locale}/developer/create-profile`;
  }

  return `/${locale}/complete-profile`;
}

async function getJson(path, locale, token) {
  const headers = {
    "Accept-Language": locale,
    Accept: "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(path, {
    method: "GET",
    headers,
    credentials: "include",
  });
  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === "string"
        ? payload
        : payload?.message || payload?.error || "Request failed.";
    throw new Error(message);
  }

  return payload;
}

async function postForm(path, locale, formData, token) {
  const headers = {
    "Accept-Language": locale,
    Accept: "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(path, {
    method: "POST",
    headers,
    body: formData,
    credentials: "include",
  });
  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === "string"
        ? payload
        : payload?.message || payload?.error || "Request failed.";
    return {
      success: false,
      status: response.status,
      message,
    };
  }

  return {
    success: true,
    status: response.status,
    message:
      typeof payload === "string"
        ? payload
        : payload?.message || "",
  };
}

export default function MarketScanClientShell({
  locale,
}) {
  const router = useRouter();
  const didInitRef = useRef(false);
  const [isReady, setIsReady] = useState(false);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  const [authToken, setAuthToken] = useState("");
  const [comment, setComment] = useState("");
  const [developers, setDevelopers] = useState([createDeveloperItem()]);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [options, setOptions] = useState({
    countries: [],
    expertiseLevels: [],
    expertises: [],
  });

  useEffect(() => {
    if (didInitRef.current) {
      return;
    }

    didInitRef.current = true;
    const frameId = window.requestAnimationFrame(() => {
      const token = getToken() || "";
      const role = getStoredRole();
      const isProfileComplete = getStoredProfileComplete();

      if (!token) {
        router.replace(`/${locale}/login`);
        return;
      }

      if (!isMarketScanRole(role)) {
        router.replace(`/${locale}/unauthorized`);
        return;
      }

      if (!isProfileComplete) {
        router.replace(resolveCompletionPath(locale, role));
        return;
      }

      setAuthToken(token);
      setIsLoadingOptions(true);

      Promise.all([
        getJson("/api/countries", locale, token),
        getJson("/api/expertise-level", locale, token),
        getJson("/api/expertise/index-nav", locale, token),
      ])
        .then(([countriesPayload, expertiseLevelsPayload, expertiseIndexPayload]) => {
          const normalizedOptions = {
            countries: normalizeCountries(countriesPayload),
            expertiseLevels: normalizeExpertiseLevels(expertiseLevelsPayload),
            expertises: normalizeExpertiseIndexNav(expertiseIndexPayload).map((item) => ({
              id: item.id,
              title: item.title,
              technologies: item.technologies.map((technology) => ({
                id: technology.id,
                title: technology.title,
              })),
            })),
          };

          window.requestAnimationFrame(() => {
            setOptions(normalizedOptions);
            setIsReady(true);
            setIsLoadingOptions(false);
          });
        })
        .catch(() => {
          window.requestAnimationFrame(() => {
            setLoadError("Unable to load market scan form data.");
            setIsReady(true);
            setIsLoadingOptions(false);
          });
        });
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [locale, router]);

  function handleDeveloperChange(index, field, value) {
    setDevelopers((current) =>
      current.map((item, itemIndex) => {
        if (itemIndex !== index) {
          return item;
        }

        if (field === "expertise_id") {
          return { ...item, expertise_id: value, technology_id: "" };
        }

        return { ...item, [field]: value };
      })
    );
  }

  function handleAddDeveloper() {
    setDevelopers((current) => [...current, createDeveloperItem()]);
  }

  function handleRemoveDeveloper(index) {
    setDevelopers((current) => current.filter((_, itemIndex) => itemIndex !== index));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");
    setSubmitSuccess("");
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.set("comment", comment);
      formData.set("auth_token", authToken);

      developers.forEach((item, index) => {
        formData.set(`info[${index}][expertise_id]`, String(item.expertise_id));
        if (item.technology_id) {
          formData.set(`info[${index}][technology_id]`, String(item.technology_id));
        }
        formData.set(`info[${index}][country_id]`, String(item.country_id));
        formData.set(
          `info[${index}][expertise_level]`,
          String(item.expertise_level)
        );
        formData.set(`info[${index}][city]`, String(item.city));
        formData.set(`info[${index}][amount]`, String(item.amount));
      });

      const result = await postForm(
        "/api/market-scan/store",
        locale,
        formData,
        authToken
      );

      if (!result.success) {
        setSubmitError(result.message || `Request failed (${result.status}).`);
        setIsSubmitting(false);
        return;
      }

      setSubmitSuccess(
        result.message || "Market scan request created successfully."
      );
      setComment("");
      setDevelopers([createDeveloperItem()]);
      setIsSubmitting(false);
    } catch {
      setSubmitError("Unable to submit market scan request.");
      setIsSubmitting(false);
    }
  }

  if (!isReady || isLoadingOptions) {
    return (
      <div className="rounded-2xl border border-[#398141]/15 bg-white/95 px-6 py-10 text-center text-sm text-slate-600 shadow-[0_12px_28px_rgba(15,26,20,0.08)]">
        Loading market scan form...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="rounded-2xl border border-[#f0e8a0] bg-[#fffde7] px-6 py-4 text-sm text-slate-700">
        {loadError}
      </div>
    );
  }

  return (
    <MarketScanForm
      comment={comment}
      developers={developers}
      options={options}
      isSubmitting={isSubmitting}
      submitError={submitError}
      submitSuccess={submitSuccess}
      onCommentChange={setComment}
      onDeveloperChange={handleDeveloperChange}
      onAddDeveloper={handleAddDeveloper}
      onRemoveDeveloper={handleRemoveDeveloper}
      onSubmit={handleSubmit}
    />
  );
}
