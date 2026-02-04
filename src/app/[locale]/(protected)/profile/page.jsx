"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Dialog, Transition } from "@headlessui/react";
import {
  defaultLocale,
  isSupportedLocale,
  localeLabels,
  locales,
} from "@/lib/i18n/config";
import useLocalePath from "@/hooks/useLocalePath";
import {
  clearAuthStorage,
  getStoredProfileComplete,
  getStoredRole,
  getStoredUser,
} from "@/lib/auth/auth-storage";
import Navbar from "@/components/site-nav/Navbar";
import LanguageSwitcher from "@/components/site-nav/LanguageSwitcher";
import { useTranslations } from "@/providers/TranslationProvider";

async function postJsonAllowError(path, body) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });

  const contentType = response.headers.get("content-type") || "";
  return contentType.includes("application/json")
    ? await response.json()
    : await response.text();
}

async function postJson(path, body) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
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

export default function ProfilePage() {
  const router = useRouter();
  const { t } = useTranslations();
  const params = useParams();
  const locale =
    typeof params?.locale === "string" && isSupportedLocale(params.locale)
      ? params.locale
      : defaultLocale;
  const buildLocalePath = useLocalePath();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const deleteInputRef = useRef(null);
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  const [canEdit, setCanEdit] = useState(false);
  const [isProfileComplete, setIsProfileComplete] = useState(true);
  const [editPath, setEditPath] = useState(`/${locale}`);
  const [profileViewPath, setProfileViewPath] = useState(
    `/${locale}/profile/view`
  );
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);

  useEffect(() => {
    setUser(getStoredUser());
    const storedRole = getStoredRole();
    setRole(storedRole);
    const storedProfileComplete = getStoredProfileComplete();
    const isDeveloper = storedRole === "developer";
    const isCompany = storedRole === "company";
    const isPartner = storedRole === "partner";
    const profileComplete =
      isDeveloper || isCompany || isPartner ? storedProfileComplete : true;
    setIsProfileComplete(profileComplete);
    setCanEdit(isDeveloper || isCompany || isPartner);
    if (isDeveloper) {
      setEditPath(
        profileComplete
          ? `/${locale}/developer/update-profile`
          : `/${locale}/developer/create-profile`
      );
      return;
    }
    if (isCompany) {
      setEditPath(
        profileComplete
          ? `/${locale}/company/profile`
          : `/${locale}/complete-profile`
      );
      return;
    }
    if (isPartner) {
      setEditPath(
        profileComplete
          ? `/${locale}/partner/update-profile`
          : `/${locale}/partner/create-profile`
      );
      return;
    }
    setEditPath(`/${locale}`);
  }, [locale]);

  useEffect(() => {
    setProfileViewPath(`/${locale}/profile/view`);
  }, [locale]);

  const profileActionTitle = isProfileComplete
    ? t("settings.profile.actionTitle")
    : t("settings.profile.completeTitle");
  const profileActionSubtitle = isProfileComplete
    ? t("settings.profile.actionSubtitle")
    : t("settings.profile.completeSubtitle");
  const canDelete = role === "developer" && isProfileComplete;
  const normalizedDeleteConfirmation = deleteConfirmation.trim().toUpperCase();
  const isDeleteConfirmationValid = normalizedDeleteConfirmation === "CONFIRM";

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await postJsonAllowError("/api/logout", {});
    } catch (error) {
      // Ignore logout failures; proceed with local cleanup.
    } finally {
      clearAuthStorage();
      setIsLoggingOut(false);
      setIsLogoutDialogOpen(false);
      router.push(`/${locale}`);
    }
  };

  const openLogoutDialog = () => {
    if (isLoggingOut) {
      return;
    }
    setIsLogoutDialogOpen(true);
  };

  const closeLogoutDialog = () => {
    if (isLoggingOut) {
      return;
    }
    setIsLogoutDialogOpen(false);
  };

  const openDeleteDialog = () => {
    if (!canDelete || isDeleting) {
      return;
    }
    setDeleteError("");
    setDeleteConfirmation("");
    setIsDeleteDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    if (isDeleting) {
      return;
    }
    setIsDeleteDialogOpen(false);
    setDeleteConfirmation("");
  };

  const handleDeleteProfile = async () => {
    if (!canEdit || isDeleting || !isDeleteConfirmationValid) {
      return;
    }

    setDeleteError("");
    setIsDeleting(true);
    try {
      await postJson("/api/developer/delete", {});
      clearAuthStorage();
      setIsDeleteDialogOpen(false);
      router.push(`/${locale}`);
    } catch (error) {
      setDeleteError(
        error?.message || t("settings.security.deleteFailed")
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#3981411f,_transparent_55%),linear-gradient(180deg,_#f7faf7_0%,_#ffffff_45%)] px-4 pb-16 pt-10">
        <div className="mx-auto max-w-5xl space-y-8">
          <section className="rounded-3xl border border-[#398141]/12 bg-white/90 p-6 shadow-[0_12px_30px_rgba(15,26,20,0.08)]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#398141]/20 bg-[#398141]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-[#2f6a35]">
                  {t("settings.badge")}
                </span>
                <h1 className="text-3xl font-semibold text-slate-900 sm:text-4xl">
                  {t("settings.title")}
                </h1>
                <p className="max-w-2xl text-sm text-slate-600 sm:text-base">
                  {t("settings.subtitle")}
                </p>
              </div>
              <div className="rounded-2xl border border-[#398141]/15 bg-[#398141]/5 px-4 py-3 text-sm text-slate-700">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2f6a35]">
                  {t("settings.signedIn")}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {user?.email || t("settings.accountFallback")}
                </p>
                {user?.role && (
                  <span className="mt-2 inline-flex items-center rounded-full border border-[#398141]/20 bg-white px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#2f6a35]">
                    {t(`auth.roles.${user.role}`)}
                  </span>
                )}
              </div>
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <div className="space-y-6">
              <section className="space-y-4 rounded-3xl border border-[#398141]/12 bg-white/90 p-6 shadow-[0_12px_30px_rgba(15,26,20,0.08)]">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-2">
                    <h2 className="text-lg font-semibold text-slate-900">
                      {t("settings.profile.title")}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {t("settings.profile.description")}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="inline-flex items-center rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#398141]/40 hover:text-[#398141] disabled:cursor-not-allowed disabled:opacity-60"
                    onClick={() => router.push(profileViewPath)}
                    disabled={!canEdit || !isProfileComplete}
                  >
                    {t("settings.profile.viewButton")}
                  </button>
                </div>
                <button
                  type="button"
                  className="group flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-4 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-[#398141]/40 hover:text-[#398141] disabled:cursor-not-allowed disabled:opacity-60"
                  onClick={() => router.push(editPath)}
                  disabled={!canEdit}
                >
                  <span className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[#398141]/15 bg-[#398141]/10 text-[#2f6a35]">
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M12 20h9"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                        <path
                          d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    <span className="text-start">
                      <span className="block text-sm font-semibold">
                        {profileActionTitle}
                      </span>
                      <span className="block text-xs text-slate-500">
                        {profileActionSubtitle}
                      </span>
                    </span>
                  </span>
                  <span className="text-slate-400 transition group-hover:text-[#398141]">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="m9 6 6 6-6 6"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </button>
                {!canEdit && (
                  <p className="text-xs text-slate-500">
                    {t("settings.profile.unavailable")}
                  </p>
                )}
              </section>

              <section className="space-y-4 rounded-3xl border border-rose-200/70 bg-white/90 p-6 shadow-[0_12px_30px_rgba(15,26,20,0.08)]">
                <div className="space-y-2">
                  <h2 className="text-lg font-semibold text-slate-900">
                    {t("settings.security.title")}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {t("settings.security.description")}
                  </p>
                </div>
                <button
                  type="button"
                  className="flex w-full items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 px-4 py-4 text-sm font-semibold text-rose-600 shadow-sm transition hover:border-rose-300 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                  onClick={openLogoutDialog}
                  disabled={isLoggingOut}
                >
                  <span className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-rose-200 bg-white text-rose-500">
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="m16 17 5-5-5-5"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M21 12H9"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    <span className="text-start">
                      <span className="block text-sm font-semibold">
                        {isLoggingOut
                          ? t("settings.security.loggingOut")
                          : t("settings.security.logout")}
                      </span>
                      <span className="block text-xs text-rose-400">
                        {t("settings.security.logoutHint")}
                      </span>
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  className="flex w-full items-center justify-between rounded-2xl border border-rose-300 bg-rose-100 px-4 py-4 text-sm font-semibold text-rose-700 shadow-sm transition hover:border-rose-400 hover:text-rose-800 disabled:cursor-not-allowed disabled:opacity-60"
                  onClick={openDeleteDialog}
                  disabled={!canDelete || isDeleting}
                >
                  <span className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-rose-200 bg-white text-rose-600">
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M3 6h18"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                        <path
                          d="M8 6V4h8v2"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                        <path
                          d="M6 6l1 14h10l1-14"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                    <span className="text-start">
                      <span className="block text-sm font-semibold">
                        {isDeleting
                          ? t("settings.security.deletingProfile")
                          : t("settings.security.deleteProfile")}
                      </span>
                      <span className="block text-xs text-rose-500">
                        {t("settings.security.deleteProfileHint")}
                      </span>
                    </span>
                  </span>
                </button>
                {!canDelete && canEdit && (
                  <p className="text-xs text-slate-500">
                    {t("settings.security.deleteUnavailable")}
                  </p>
                )}
                {deleteError && !isDeleteDialogOpen && (
                  <p className="text-xs text-rose-500">{deleteError}</p>
                )}
              </section>
            </div>

            <section className="space-y-4 rounded-3xl border border-[#398141]/12 bg-white/90 p-6 shadow-[0_12px_30px_rgba(15,26,20,0.08)]">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                  <h2 className="text-lg font-semibold text-slate-900">
                    {t("settings.language.title")}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {t("settings.language.description")}
                  </p>
                </div>
                <LanguageSwitcher
                  showOnMobile
                  className="sm:hidden"
                  buttonClassName="w-full justify-between px-4 py-2 text-sm"
                />
              </div>

              <div className="hidden grid-cols-2 gap-3 sm:grid">
                {locales.map((value, index) => {
                  const isActive = value === locale;
                  const isLastOdd =
                    locales.length % 2 !== 0 && index === locales.length - 1;
                  return (
                    <Link
                      key={value}
                      href={buildLocalePath(value)}
                      aria-current={isActive ? "true" : undefined}
                      className={`inline-flex items-center justify-between gap-3 rounded-full border px-5 py-3 text-sm font-semibold shadow-sm transition ${
                        isActive
                          ? "border-[#398141]/50 bg-[#398141]/10 text-[#2f6a35]"
                          : "border-slate-200 bg-white text-slate-700 hover:border-[#398141]/40 hover:text-[#398141]"
                      } ${isLastOdd ? "col-span-2 justify-self-center px-6" : ""}`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`inline-flex h-4 w-4 items-center justify-center rounded-full border ${
                            isActive
                              ? "border-[#398141] bg-[#398141]/10 text-[#2f6a35]"
                              : "border-slate-300 text-transparent"
                          }`}
                        >
                          <svg
                            width="10"
                            height="10"
                            viewBox="0 0 24 24"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d="m5 12 4 4 10-10"
                              stroke="currentColor"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                        {localeLabels[value]}
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          isActive ? "text-[#2f6a35]" : "text-slate-400"
                        }`}
                      >
                        {isActive
                          ? t("settings.language.current")
                          : t("settings.language.switch")}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </main>

      <Transition show={isDeleteDialogOpen} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-50"
          onClose={closeDeleteDialog}
          initialFocus={deleteInputRef}
        >
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-200"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-150"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" />
          </Transition.Child>

          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-200"
                enterFrom="opacity-0 translate-y-2 scale-95"
                enterTo="opacity-100 translate-y-0 scale-100"
                leave="ease-in duration-150"
                leaveFrom="opacity-100 translate-y-0 scale-100"
                leaveTo="opacity-0 translate-y-2 scale-95"
              >
                <Dialog.Panel className="w-full max-w-md rounded-3xl border border-rose-200/80 bg-white p-6 shadow-[0_25px_60px_rgba(15,26,20,0.2)]">
                  <div className="flex items-start gap-4">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 text-rose-600">
                      <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M3 6h18"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                        <path
                          d="M8 6V4h8v2"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                        <path
                          d="M6 6l1 14h10l1-14"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                    <div className="flex-1">
                      <Dialog.Title className="text-lg font-semibold text-slate-900">
                        {t("settings.security.deleteDialogTitle")}
                      </Dialog.Title>
                      <Dialog.Description className="mt-2 text-sm text-slate-600">
                        {t("settings.security.deleteDialogDescription")}
                      </Dialog.Description>
                    </div>
                  </div>

                  <div className="mt-5">
                    <label className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                      {t("settings.security.deleteDialogInputLabel")}
                    </label>
                    <input
                      ref={deleteInputRef}
                      type="text"
                      value={deleteConfirmation}
                      onChange={(event) => setDeleteConfirmation(event.target.value)}
                      placeholder={t("settings.security.deleteDialogPlaceholder")}
                      className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm transition focus:border-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-200"
                      disabled={isDeleting}
                      autoComplete="off"
                    />
                    <p className="mt-2 text-xs text-slate-500">
                      {t("settings.security.deleteDialogHint")}
                    </p>
                    {deleteError && (
                      <p className="mt-2 text-xs text-rose-500">{deleteError}</p>
                    )}
                  </div>

                  <div className="mt-6 grid gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      className="inline-flex w-full items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
                      onClick={closeDeleteDialog}
                      disabled={isDeleting}
                    >
                      {t("settings.security.deleteDialogCancel")}
                    </button>
                    <button
                      type="button"
                      className="inline-flex w-full items-center justify-center rounded-2xl border border-rose-200 bg-rose-500 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-rose-200/50 transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
                      onClick={handleDeleteProfile}
                      disabled={!isDeleteConfirmationValid || isDeleting}
                    >
                      {isDeleting
                        ? t("settings.security.deletingProfile")
                        : t("settings.security.deleteDialogConfirm")}
                    </button>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>

      <Transition show={isLogoutDialogOpen} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-50"
          onClose={closeLogoutDialog}
        >
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-200"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-150"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" />
          </Transition.Child>

          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-200"
                enterFrom="opacity-0 translate-y-2 scale-95"
                enterTo="opacity-100 translate-y-0 scale-100"
                leave="ease-in duration-150"
                leaveFrom="opacity-100 translate-y-0 scale-100"
                leaveTo="opacity-0 translate-y-2 scale-95"
              >
                <Dialog.Panel className="w-full max-w-md rounded-3xl border border-rose-200/80 bg-white p-6 shadow-[0_25px_60px_rgba(15,26,20,0.2)]">
                  <div className="flex items-start gap-4">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 text-rose-600">
                      <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="m16 17 5-5-5-5"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M21 12H9"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    <div className="flex-1">
                      <Dialog.Title className="text-lg font-semibold text-slate-900">
                        {t("settings.security.logoutDialogTitle")}
                      </Dialog.Title>
                      <Dialog.Description className="mt-2 text-sm text-slate-600">
                        {t("settings.security.logoutDialogDescription")}
                      </Dialog.Description>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      className="inline-flex w-full items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
                      onClick={closeLogoutDialog}
                      disabled={isLoggingOut}
                    >
                      {t("settings.security.logoutDialogCancel")}
                    </button>
                    <button
                      type="button"
                      className="inline-flex w-full items-center justify-center rounded-2xl border border-rose-200 bg-rose-500 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-rose-200/50 transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                    >
                      {isLoggingOut
                        ? t("settings.security.loggingOut")
                        : t("settings.security.logoutDialogConfirm")}
                    </button>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </>
  );
}
