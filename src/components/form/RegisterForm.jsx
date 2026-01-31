"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useParams, useRouter } from "next/navigation";
import { Combobox, Listbox, Transition } from "@headlessui/react";
import { registerSchema } from "@/lib/auth/auth-schemas";
import { registerUser } from "@/lib/auth/auth-api";
import { setRegisterResponse } from "@/lib/auth/auth-storage";
import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import { useTranslations } from "@/providers/TranslationProvider";
import { fetchNumberCodes } from "@/api-client/number-code";
import {
  buildInternationalPhoneNumber,
  getCountryPhoneLength,
  validatePhoneNumberByCountryName,
} from "@/lib/validation/phone-validation";

export default function RegisterForm() {
  const router = useRouter();
  const { t } = useTranslations();
  const params = useParams();
  const locale =
    typeof params?.locale === "string" && isSupportedLocale(params.locale)
      ? params.locale
      : defaultLocale;

  const [serverError, setServerError] = useState("");
  const [numberCodes, setNumberCodes] = useState([]);
  const [numberCodesError, setNumberCodesError] = useState("");
  const [isNumberCodesLoading, setIsNumberCodesLoading] = useState(true);
  const phoneInputRef = useRef(null);
  const [countryQuery, setCountryQuery] = useState("");

  const resolveFieldError = (error) => {
    if (!error?.message) {
      return "";
    }
    const translated = t(error.message);
    return translated === error.message ? error.message : translated;
  };

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    trigger,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: "onBlur",
    defaultValues: {
      role: "developer",
      country_name: "",
    },
  });

  const countryNameValue = watch("country_name");
  const roleValue = watch("role");
  const requiredPhoneLength = countryNameValue
    ? getCountryPhoneLength(countryNameValue)
    : null;
  const inputBase =
    "w-full rounded-2xl border bg-white px-4 py-3 text-sm text-emerald-950 shadow-sm outline-none transition focus:ring-2";
  const inputNormal =
    "border-black/10 focus:border-emerald-500 focus:ring-emerald-200";
  const inputError =
    "border-rose-300 focus:border-rose-400 focus:ring-rose-200";
  const labelClass = "text-xs font-semibold uppercase tracking-[0.18em] text-emerald-900/70";
  const roleOptions = [
    { value: "company", label: t("auth.roles.company") },
    { value: "partner", label: t("auth.roles.partner") },
    { value: "developer", label: t("auth.roles.developer") },
  ];
  const selectedRole =
    roleOptions.find((option) => option.value === roleValue) ?? roleOptions[0];
  const filteredCountries =
    countryQuery.trim() === ""
      ? numberCodes
      : numberCodes.filter((country) =>
          country?.name
            ?.toLowerCase()
            .includes(countryQuery.trim().toLowerCase())
        );

  useEffect(() => {
    let isActive = true;
    const controller = new AbortController();

    setIsNumberCodesLoading(true);
    setNumberCodesError("");

    fetchNumberCodes(locale, controller.signal)
      .then((codes) => {
        if (!isActive) {
          return;
        }
        setNumberCodes(Array.isArray(codes) ? codes : []);
      })
      .catch(() => {
        if (!isActive) {
          return;
        }
        setNumberCodes([]);
        setNumberCodesError("auth.register.errors.numberCodeLoad");
      })
      .finally(() => {
        if (!isActive) {
          return;
        }
        setIsNumberCodesLoading(false);
      });

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [locale]);

  const resolveDialDigits = () => {
    if (!countryNameValue) {
      return "";
    }
    const selectedCountry = numberCodes.find(
      (country) => country?.name === countryNameValue
    );
    return selectedCountry?.dial_code
      ? selectedCountry.dial_code.replace(/\D/g, "")
      : "";
  };

  const extractNationalDigits = (rawValue, dialDigits, requiredLength) => {
    const raw = String(rawValue || "").trim();
    let digitsOnly = raw.replace(/\D/g, "");
    if (!dialDigits) {
      return digitsOnly;
    }
    if (raw.startsWith("+") && digitsOnly.startsWith(dialDigits)) {
      digitsOnly = digitsOnly.slice(dialDigits.length);
    } else if (requiredLength && digitsOnly.length > requiredLength) {
      while (digitsOnly.startsWith(dialDigits) && digitsOnly.length > requiredLength) {
        digitsOnly = digitsOnly.slice(dialDigits.length);
      }
    }
    return digitsOnly;
  };

  const ensureCaretAfterPrefix = () => {
    const dialDigits = resolveDialDigits();
    if (!dialDigits || !phoneInputRef.current) {
      return;
    }
    const prefixLength = `+${dialDigits} `.length;
    const input = phoneInputRef.current;
    const start = input.selectionStart ?? 0;
    if (start < prefixLength) {
      input.setSelectionRange(prefixLength, prefixLength);
    }
  };

  useEffect(() => {
    if (!countryNameValue) {
      return;
    }
    const dialDigits = resolveDialDigits();
    if (!dialDigits) {
      return;
    }
    const currentValue = getValues("phone_number") || "";
    const nextValue = `+${dialDigits} `;
    if (nextValue !== currentValue) {
      setValue("phone_number", nextValue, { shouldValidate: true });
      if (phoneInputRef.current) {
        requestAnimationFrame(ensureCaretAfterPrefix);
      }
    } else {
      trigger("phone_number");
    }
  }, [countryNameValue, numberCodes, getValues, setValue, trigger]);

  const onSubmit = async (values) => {
    setServerError("");

    try {
      const selectedCountry = numberCodes.find(
        (country) => country?.name === values.country_name
      );
      if (!selectedCountry?.dial_code) {
        setServerError(t("auth.register.errors.countryCodeMissing"));
        return;
      }
      const dialDigits = selectedCountry.dial_code.replace(/\D/g, "");
      let nationalDigits = extractNationalDigits(
        values.phone_number,
        dialDigits,
        requiredPhoneLength
      );
      const requiredLength = getCountryPhoneLength(values.country_name);
      const validationResult = validatePhoneNumberByCountryName(
        values.country_name,
        nationalDigits
      );
      if (validationResult !== true) {
        setError("phone_number", {
          type: "manual",
          message: validationResult,
        });
        return;
      }
      if (requiredLength) {
        nationalDigits = nationalDigits.slice(0, requiredLength);
      }
      const phone_number = buildInternationalPhoneNumber({
        dialCode: selectedCountry?.dial_code,
        phoneNumber: nationalDigits,
      });
      const { country_name, ...rest } = values;
      const response = await registerUser({
        ...rest,
        phone_number,
      });
      setRegisterResponse(response);
      router.push(`/${locale}/verify-otp`);
    } catch (error) {
      setServerError(error?.message || t("auth.register.errors.default"));
    }
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
      <div className="space-y-2">
        <label className={labelClass}>
          {t("auth.register.fields.email.label")}
        </label>
        <input
          className={`${inputBase} ${
            errors.email ? inputError : inputNormal
          }`}
          placeholder={t("auth.register.fields.email.placeholder")}
          type="email"
          {...register("email")}
        />
        {errors.email ? (
          <p className="mt-2 text-xs text-rose-500">
            {resolveFieldError(errors.email)}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <label className={labelClass}>
          {t("auth.register.fields.password.label")}
        </label>
        <input
          className={`${inputBase} ${
            errors.password ? inputError : inputNormal
          }`}
          placeholder={t("auth.register.fields.password.placeholder")}
          type="password"
          {...register("password")}
        />
        {errors.password ? (
          <p className="mt-2 text-xs text-rose-500">
            {resolveFieldError(errors.password)}
          </p>
        ) : null}
      </div>

      <div
        className="grid gap-4 grid-cols-[minmax(0,0.65fr)_minmax(0,1.35fr)]"
        dir="ltr"
      >
        <div className="space-y-2">
          <label className={labelClass}>
            {t("auth.register.fields.country.label")}
          </label>
          <input
            type="hidden"
            {...register("country_name", {
              validate: (value) => {
                if (!value || !Array.isArray(numberCodes) || numberCodes.length === 0) {
                  return true;
                }
                const match = numberCodes.some(
                  (country) => country?.name === value
                );
                return match || "auth.register.errors.countryInvalid";
              },
            })}
          />
          <Combobox
            value={countryNameValue || ""}
            onChange={(value) => {
              setValue("country_name", value, { shouldValidate: true });
              setCountryQuery("");
            }}
          >
            {({ open }) => (
              <div className="relative">
                <Combobox.Input
                  className={`${inputBase} ${
                    errors.country_name ? inputError : inputNormal
                  } py-3.5 text-base sm:text-sm disabled:cursor-not-allowed disabled:bg-emerald-50`}
                  placeholder={t("auth.register.fields.country.placeholder")}
                  displayValue={(value) => value || ""}
                  disabled={isNumberCodesLoading}
                  autoComplete="off"
                  onChange={(event) => {
                    setCountryQuery(event.target.value);
                    setValue("country_name", event.target.value, {
                      shouldValidate: true,
                    });
                  }}
                />
                <Combobox.Button className="absolute inset-y-0 right-4 flex items-center text-emerald-700">
                  <svg
                    className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`}
                    viewBox="0 0 20 20"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="m6 8 4 4 4-4"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Combobox.Button>
                <Transition
                  as={Fragment}
                  enter="transition ease-out duration-150"
                  enterFrom="opacity-0 translate-y-1"
                  enterTo="opacity-100 translate-y-0"
                  leave="transition ease-in duration-120"
                  leaveFrom="opacity-100 translate-y-0"
                  leaveTo="opacity-0 translate-y-1"
                >
                  <Combobox.Options className="absolute z-10 mt-2 w-full max-h-64 overflow-y-auto rounded-2xl border border-emerald-100 bg-white p-2 text-sm shadow-[0_20px_45px_rgba(15,26,20,0.15)] focus:outline-none">
                    {filteredCountries.length === 0 ? (
                      <div className="px-3 py-2 text-sm text-emerald-800/70">
                        {t("auth.register.fields.country.noResults")}
                      </div>
                    ) : (
                      filteredCountries.map((country) => (
                        <Combobox.Option
                          key={country?.id ?? `${country?.code}-${country?.dial_code}`}
                          value={country?.name}
                          className={({ active }) =>
                            `flex cursor-pointer items-center justify-between rounded-xl px-3 py-3 text-base sm:text-sm transition ${
                              active
                                ? "bg-emerald-50 text-emerald-900"
                                : "text-emerald-800"
                            }`
                          }
                        >
                          {({ selected }) => (
                            <>
                              <span className="font-medium">
                                {country?.name}
                                {country?.dial_code
                                  ? ` (${country.dial_code})`
                                  : ""}
                              </span>
                              {selected ? (
                                <span className="text-emerald-600">
                                  <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    aria-hidden="true"
                                  >
                                    <path
                                      d="m5 12 4 4 10-10"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                </span>
                              ) : null}
                            </>
                          )}
                        </Combobox.Option>
                      ))
                    )}
                  </Combobox.Options>
                </Transition>
              </div>
            )}
          </Combobox>
          {errors.country_name ? (
            <p className="mt-2 text-xs text-rose-500">
              {resolveFieldError(errors.country_name)}
            </p>
          ) : null}
          {numberCodesError ? (
            <p className="mt-2 text-xs text-rose-500">
              {t(numberCodesError)}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <label className={labelClass}>
            {t("auth.register.fields.phone.label")}
          </label>
          <input
            ref={phoneInputRef}
            className={`${inputBase} ${
              errors.phone_number ? inputError : inputNormal
            }`}
            placeholder={t("auth.register.fields.phone.placeholder")}
            type="tel"
            inputMode="numeric"
            maxLength={
              requiredPhoneLength
                ? `+${resolveDialDigits()} `.length + requiredPhoneLength
                : undefined
            }
            onFocus={ensureCaretAfterPrefix}
            onClick={ensureCaretAfterPrefix}
            onKeyDown={(event) => {
              const dialDigits = resolveDialDigits();
              if (!dialDigits) {
                return;
              }
              const prefixLength = `+${dialDigits} `.length;
              const input = event.currentTarget;
              const start = input.selectionStart ?? 0;
              const end = input.selectionEnd ?? 0;
              const isDeleting =
                event.key === "Backspace" || event.key === "Delete";
              if (isDeleting && start < prefixLength && end > prefixLength) {
                event.preventDefault();
                const prefix = `+${dialDigits} `;
                const suffix = input.value.slice(end);
                setValue("phone_number", `${prefix}${suffix}`, {
                  shouldValidate: true,
                });
                requestAnimationFrame(ensureCaretAfterPrefix);
                return;
              }
              if (isDeleting && start <= prefixLength) {
                event.preventDefault();
                input.setSelectionRange(prefixLength, prefixLength);
                return;
              }
              if (start < prefixLength && event.key.length === 1) {
                event.preventDefault();
                input.setSelectionRange(prefixLength, prefixLength);
              }
              if (end < prefixLength) {
                input.setSelectionRange(prefixLength, prefixLength);
              }
            }}
            {...register("phone_number", {
              onChange: (event) => {
                const dialDigits = resolveDialDigits();
                let nationalDigits = extractNationalDigits(
                  event.target.value,
                  dialDigits,
                  requiredPhoneLength
                );
                if (requiredPhoneLength) {
                  nationalDigits = nationalDigits.slice(0, requiredPhoneLength);
                }
                const nextValue = dialDigits
                  ? `+${dialDigits} ${nationalDigits}`
                  : nationalDigits;
                if (nextValue !== event.target.value) {
                  setValue("phone_number", nextValue, { shouldValidate: true });
                }
              },
              validate: (value) => {
                if (!value || !countryNameValue) {
                  return true;
                }
                const dialDigits = resolveDialDigits();
                const normalized = extractNationalDigits(
                  value,
                  dialDigits,
                  requiredPhoneLength
                );
                const result = validatePhoneNumberByCountryName(
                  countryNameValue,
                  normalized
                );
                return result === true || result;
              },
            })}
          />
          {errors.phone_number ? (
            <p className="mt-2 text-xs text-rose-500">
              {resolveFieldError(errors.phone_number)}
            </p>
          ) : null}
        </div>
      </div>

      <div className="space-y-2">
        <label className={labelClass}>
          {t("auth.register.fields.role.label")}
        </label>
        <input type="hidden" {...register("role")} />
        <Listbox
          value={roleValue}
          onChange={(value) => setValue("role", value, { shouldValidate: true })}
        >
          {({ open }) => (
            <div className="relative">
              <Listbox.Button
                className={`${inputBase} ${
                  errors.role ? inputError : inputNormal
                } flex items-center justify-between py-3.5 text-base sm:text-sm`}
              >
                <span className="font-medium text-emerald-950">
                  {selectedRole?.label}
                </span>
                <svg
                  className={`h-4 w-4 text-emerald-700 transition ${open ? "rotate-180" : ""}`}
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="m6 8 4 4 4-4"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Listbox.Button>
              <Transition
                as={Fragment}
                enter="transition ease-out duration-150"
                enterFrom="opacity-0 translate-y-1"
                enterTo="opacity-100 translate-y-0"
                leave="transition ease-in duration-120"
                leaveFrom="opacity-100 translate-y-0"
                leaveTo="opacity-0 translate-y-1"
              >
                <Listbox.Options className="absolute z-10 mt-2 w-full max-h-64 overflow-y-auto rounded-2xl border border-emerald-100 bg-white p-2 text-sm shadow-[0_20px_45px_rgba(15,26,20,0.15)] focus:outline-none">
                  {roleOptions.map((option) => (
                    <Listbox.Option
                      key={option.value}
                      value={option.value}
                      className={({ active }) =>
                        `flex cursor-pointer items-center justify-between rounded-xl px-3 py-3 text-base sm:text-sm transition ${
                          active
                            ? "bg-emerald-50 text-emerald-900"
                            : "text-emerald-800"
                        }`
                      }
                    >
                      {({ selected }) => (
                        <>
                          <span className="font-medium">{option.label}</span>
                          {selected ? (
                            <span className="text-emerald-600">
                              <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                aria-hidden="true"
                              >
                                <path
                                  d="m5 12 4 4 10-10"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </span>
                          ) : null}
                        </>
                      )}
                    </Listbox.Option>
                  ))}
                </Listbox.Options>
              </Transition>
            </div>
          )}
        </Listbox>
        {errors.role ? (
          <p className="mt-2 text-xs text-rose-500">
            {resolveFieldError(errors.role)}
          </p>
        ) : null}
      </div>

      {serverError ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 shadow-sm">
          {serverError}
        </div>
      ) : null}

      <button
        className="w-full rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:-translate-y-0.5 hover:bg-emerald-700 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting
          ? t("auth.register.actions.creating")
          : t("auth.register.actions.create")}
      </button>

      <div className="text-center text-xs text-emerald-900/60">
        {t("auth.register.actions.alreadyRegistered")}{" "}
        <button
          className="font-semibold text-emerald-700 hover:text-emerald-800"
          type="button"
          onClick={() => router.push(`/${locale}/login`)}
        >
          {t("auth.register.actions.signIn")}
        </button>
      </div>
    </form>
  );
}





