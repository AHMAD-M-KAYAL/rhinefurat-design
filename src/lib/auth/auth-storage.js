import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";

export const AUTH_TOKEN_KEY = "auth_token";
export const AUTH_USER_KEY = "auth_user";
export const PENDING_EMAIL_KEY = "pending_verification_email";
export const REGISTER_RESPONSE_KEY = "register_response";
export const OTP_NOTICE_KEY = "otp_notice";
export const PROFILE_NOTICE_KEY = "profile_notice";
export const AUTH_EVENT = "auth:changed";

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readStorage(key) {
  if (!canUseStorage()) {
    return null;
  }

  try {
    return window.localStorage.getItem(key);
  } catch (error) {
    return null;
  }
}

function writeStorage(key, value) {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.setItem(key, value);
    window.dispatchEvent(new Event(AUTH_EVENT));
  } catch (error) {
    // Ignore storage write failures (e.g. private mode).
  }
}

function removeStorage(key) {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.removeItem(key);
    window.dispatchEvent(new Event(AUTH_EVENT));
  } catch (error) {
    // Ignore storage removal failures.
  }
}

export function getToken() {
  return readStorage(AUTH_TOKEN_KEY);
}

export function setToken(token) {
  if (token) {
    writeStorage(AUTH_TOKEN_KEY, token);
  }
}

export function clearToken() {
  removeStorage(AUTH_TOKEN_KEY);
}

export function getStoredUser() {
  const raw = readStorage(AUTH_USER_KEY);

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    return null;
  }
}

export function normalizeProfileComplete(value) {
  if (typeof value === "boolean") {
    return value;
  }
  if (typeof value === "number") {
    return value === 1;
  }
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (normalized === "true" || normalized === "1" || normalized === "yes") {
      return true;
    }
    if (normalized === "false" || normalized === "0" || normalized === "no") {
      return false;
    }
  }
  return false;
}

export function getStoredProfileComplete() {
  const user = getStoredUser();
  return normalizeProfileComplete(user?.is_profile_complete);
}

export function getStoredRole() {
  const user = getStoredUser();
  return user?.role ?? null;
}

export function setStoredUser(user) {
  if (!user) {
    return;
  }

  writeStorage(AUTH_USER_KEY, JSON.stringify(user));
}

export function clearStoredUser() {
  removeStorage(AUTH_USER_KEY);
}

export function setPendingEmail(email) {
  if (email) {
    writeStorage(PENDING_EMAIL_KEY, email);
  }
}

export function getPendingEmail() {
  return readStorage(PENDING_EMAIL_KEY);
}

export function clearPendingEmail() {
  removeStorage(PENDING_EMAIL_KEY);
}

export function setRegisterResponse(response) {
  if (!response) {
    return;
  }

  writeStorage(REGISTER_RESPONSE_KEY, JSON.stringify(response));
}

export function getRegisterResponse() {
  const raw = readStorage(REGISTER_RESPONSE_KEY);

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    return null;
  }
}

export function clearRegisterResponse() {
  removeStorage(REGISTER_RESPONSE_KEY);
}

export function setOtpNotice(message) {
  if (message) {
    writeStorage(OTP_NOTICE_KEY, message);
  }
}

export function getOtpNotice() {
  return readStorage(OTP_NOTICE_KEY);
}

export function clearOtpNotice() {
  removeStorage(OTP_NOTICE_KEY);
}

export function setProfileNotice(message) {
  if (message) {
    writeStorage(PROFILE_NOTICE_KEY, message);
  }
}

export function getProfileNotice() {
  return readStorage(PROFILE_NOTICE_KEY);
}

export function clearProfileNotice() {
  removeStorage(PROFILE_NOTICE_KEY);
}

export function clearAuthStorage() {
  clearToken();
  clearStoredUser();
  clearPendingEmail();
  clearRegisterResponse();
  clearOtpNotice();
  clearProfileNotice();
}

function decodeBase64Url(value) {
  if (!value) {
    return null;
  }

  if (typeof window === "undefined" || typeof window.atob !== "function") {
    return null;
  }

  const padded = value.padEnd(value.length + ((4 - (value.length % 4)) % 4), "=");
  const base64 = padded.replace(/-/g, "+").replace(/_/g, "/");

  try {
    return window.atob(base64);
  } catch (error) {
    return null;
  }
}

export function parseJwt(token) {
  if (!token) {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 3) {
    return null;
  }

  const payload = decodeBase64Url(parts[1]);
  if (!payload) {
    return null;
  }

  try {
    return JSON.parse(payload);
  } catch (error) {
    return null;
  }
}

export function isTokenExpired(token) {
  if (!token) {
    return true;
  }

  const payload = parseJwt(token);
  if (!payload || typeof payload.exp !== "number") {
    return false;
  }

  return Date.now() >= payload.exp * 1000;
}

export function resolveLocale(pathname = "") {
  const segments = pathname.split("/").filter(Boolean);
  const candidate = segments[0];

  return isSupportedLocale(candidate) ? candidate : defaultLocale;
}

export function getLoginPath(pathname = "") {
  const locale = resolveLocale(pathname);
  return `/${locale}/login`;
}

export function getHomePath(pathname = "") {
  const locale = resolveLocale(pathname);
  return `/${locale}`;
}

export function logoutAndRedirect(pathname) {
  clearAuthStorage();

  if (typeof window === "undefined") {
    return;
  }

  const target = getLoginPath(pathname || window.location.pathname);
  window.location.assign(target);
}
