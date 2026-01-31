import { useCallback } from "react";
import { usePathname } from "next/navigation";
import { buildLocalePath } from "@/lib/i18n/paths";

export default function useLocalePath() {
  const pathname = usePathname();

  return useCallback(
    (targetLocale) => buildLocalePath(targetLocale, pathname),
    [pathname]
  );
}