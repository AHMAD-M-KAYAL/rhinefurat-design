"use client";

import { Fragment } from "react";
import { Combobox, Listbox, Transition } from "@headlessui/react";
import { useRegisterForm } from "@/hooks/auth/useRegisterForm";

export default function RegisterForm({
  numberCodes = [],
  numberCodesError = "",
  isNumberCodesLoading = false,
  onSubmitRegister,
}) {
  const {
    t,
    serverError,
    phoneInputRef,
    countryQuery,
    setCountryQuery,
    resolveFieldError,
    register,
    setValue,
    errors,
    isSubmitting,
    countryNameValue,
    roleValue,
    requiredPhoneLength,
    roleOptions,
    selectedRole,
    filteredCountries,
    resolveDialDigits,
    ensureCaretAfterPrefix,
    countryNameValidation,
    phoneNumberValidation,
    submitHandler,
    handleLoginClick,
  } = useRegisterForm({ numberCodes, onSubmitRegister });

  const inputBase =
    "w-full rounded-2xl border bg-white px-4 py-3 text-sm text-emerald-950 shadow-sm outline-none transition focus:ring-2";
  const inputNormal =
    "border-black/10 focus:border-emerald-500 focus:ring-emerald-200";
  const inputError =
    "border-rose-300 focus:border-rose-400 focus:ring-rose-200";
  const labelClass = "text-xs font-semibold uppercase tracking-[0.18em] text-emerald-900/70";

  return (
    <form className="space-y-6" onSubmit={submitHandler}>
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
            {...register("country_name", countryNameValidation)}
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
                          key={country.id}
                          value={country.name}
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
                                {country.name}
                                {country.dialCode ? ` (${country.dialCode})` : ""}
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
            {...register("phone_number", phoneNumberValidation)}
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
          onClick={handleLoginClick}
        >
          {t("auth.register.actions.signIn")}
        </button>
      </div>
    </form>
  );
}
