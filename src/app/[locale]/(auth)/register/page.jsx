"use client";

import { useEffect, useState } from "react";
import { normalizeNumberCodes } from "@/lib/normalize/number-code";
import AuthShell from "@/components/auth/AuthShell";
import RegisterForm from "@/components/auth/RegisterForm";
import Navbar from "@/components/site-nav/Navbar";

async function getJson(path, signal) {
  const response = await fetch(path, { method: "GET", signal });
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

async function postJson(path, body) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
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

export default function RegisterPage() {
  const [numberCodes, setNumberCodes] = useState([]);
  const [numberCodesError, setNumberCodesError] = useState("");
  const [isNumberCodesLoading, setIsNumberCodesLoading] = useState(true);

  useEffect(() => {
    let isActive = true;
    const controller = new AbortController();

    setIsNumberCodesLoading(true);
    setNumberCodesError("");

    getJson("/api/number-code", controller.signal)
      .then((payload) => {
        if (!isActive) {
          return;
        }
        setNumberCodes(normalizeNumberCodes(payload));
      })
      .catch((error) => {
        if (!isActive) {
          return;
        }
        setNumberCodes([]);
        setNumberCodesError(
          error?.message || "auth.register.errors.numberCodeLoad"
        );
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
  }, []);

  return (
    <>
      <Navbar />
      <AuthShell
        titleKey="auth.register.title"
        subtitleKey="auth.register.subtitle"
      >
        <RegisterForm
          numberCodes={numberCodes}
          numberCodesError={numberCodesError}
          isNumberCodesLoading={isNumberCodesLoading}
          onSubmitRegister={(payload) => postJson("/api/register", payload)}
        />
      </AuthShell>
    </>
  );
}
