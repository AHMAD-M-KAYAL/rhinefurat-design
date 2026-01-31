import { readFile } from "fs/promises";
import path from "path";
import { defaultLocale, isSupportedLocale } from "./config";

async function loadMessages(locale) {
  const filePath = path.join(process.cwd(), "public", "locales", `${locale}.json`);
  const contents = await readFile(filePath, "utf-8");
  return JSON.parse(contents);
}

export async function getMessages(locale) {
  const targetLocale = isSupportedLocale(locale) ? locale : defaultLocale;

  try {
    return await loadMessages(targetLocale);
  } catch (error) {
    if (targetLocale !== defaultLocale) {
      return await loadMessages(defaultLocale);
    }
  }

  return {};
}
