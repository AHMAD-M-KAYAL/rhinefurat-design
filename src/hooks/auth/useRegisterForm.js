import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useParams, useRouter } from "next/navigation";
import { registerSchema } from "@/lib/auth/auth-schemas";
import { setPendingEmail } from "@/lib/auth/auth-storage";
import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import { useTranslations } from "@/providers/TranslationProvider";
import {
  buildInternationalPhoneNumber,
  getCountryPhoneLength,
  validatePhoneNumberByCountryName,
} from "@/lib/validation/phone-validation";

function resolveLocale(params) {
  return typeof params?.locale === "string" && isSupportedLocale(params.locale)
    ? params.locale
    : defaultLocale;
}

function buildRegisterPayload(values, phone_number) {
  const { country_name, ...rest } = values;
  return {
    ...rest,
    phone_number,
  };
}

export function useRegisterForm({
  numberCodes = [],
  onSubmitRegister,
}) {
  const router = useRouter();
  const { t } = useTranslations();
  const params = useParams();
  const locale = resolveLocale(params);

  const [serverError, setServerError] = useState("");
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

  const assignServerFieldErrors = (fieldErrors) => {
    if (!fieldErrors || typeof fieldErrors !== "object") {
      return false;
    }

    const allowedFields = new Set([
      "email",
      "password",
      "phone_number",
      "country_name",
      "role",
    ]);
    const aliases = {
      country: "country_name",
    };

    let hasInlineError = false;

    Object.entries(fieldErrors).forEach(([rawField, rawMessage]) => {
      const field = aliases[rawField] || rawField;
      if (!allowedFields.has(field)) {
        return;
      }

      const message = String(rawMessage || "").trim();
      if (!message) {
        return;
      }

      setError(field, {
        type: "server",
        message,
      });
      hasInlineError = true;
    });

    return hasInlineError;
  };

  const resolveDialDigits = () => {
    if (!countryNameValue) {
      return "";
    }
    const selectedCountry = numberCodes.find(
      (country) => country?.name === countryNameValue
    );
    return selectedCountry?.dialCode
      ? selectedCountry.dialCode.replace(/\D/g, "")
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

  const countryNameValidation = {
    validate: (value) => {
      if (!value || !Array.isArray(numberCodes) || numberCodes.length === 0) {
        return true;
      }
      const match = numberCodes.some(
        (country) => country?.name === value
      );
      return match || "auth.register.errors.countryInvalid";
    },
  };

  const phoneNumberValidation = {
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
  };

  const onSubmit = async (values) => {
    setServerError("");

    try {
      const selectedCountry = numberCodes.find(
        (country) => country?.name === values.country_name
      );
      if (!selectedCountry?.dialCode) {
        setServerError(t("auth.register.errors.countryCodeMissing"));
        return;
      }
      const dialDigits = selectedCountry.dialCode.replace(/\D/g, "");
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
        dialCode: selectedCountry?.dialCode,
        phoneNumber: nationalDigits,
      });
      const payload = buildRegisterPayload(values, phone_number);
      if (typeof onSubmitRegister !== "function") {
        throw new Error(t("auth.register.errors.default"));
      }
      await onSubmitRegister(payload);
      setPendingEmail(values.email);
      router.push(`/${locale}/verify-otp`);
    } catch (error) {
      if (assignServerFieldErrors(error?.fieldErrors)) {
        return;
      }
      setServerError(error?.message || t("auth.register.errors.default"));
    }
  };

  const submitHandler = handleSubmit(onSubmit);

  const handleLoginClick = () => {
    router.push(`/${locale}/login`);
  };

  return {
    t,
    serverError,
    phoneInputRef,
    countryQuery,
    setCountryQuery,
    resolveFieldError,
    register,
    setValue,
    trigger,
    getValues,
    setError,
    errors,
    isSubmitting,
    countryNameValue,
    roleValue,
    requiredPhoneLength,
    roleOptions,
    selectedRole,
    filteredCountries,
    resolveDialDigits,
    extractNationalDigits,
    ensureCaretAfterPrefix,
    countryNameValidation,
    phoneNumberValidation,
    submitHandler,
    handleLoginClick,
  };
}
