"use client";

import { useEffect, useSyncExternalStore } from "react";

import { defaultLanguage, languages, type Language } from "@/data/i18n";

const KEY = "showcases.lang";
const listeners = new Set<() => void>();
let chosen: Language | null = null; // keeps the switch working when storage is blocked

function read(): Language {
  if (chosen) return chosen;
  try {
    const saved = window.localStorage.getItem(KEY);
    if (languages.includes(saved as Language)) return saved as Language;
  } catch {}
  return defaultLanguage;
}

function subscribe(listener: () => void) {
  const fromOtherTab = (event: StorageEvent) => {
    if (event.key === KEY) {
      chosen = null;
      listener();
    }
  };
  listeners.add(listener);
  window.addEventListener("storage", fromOtherTab);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", fromOtherTab);
  };
}

function setLanguage(language: Language) {
  chosen = language;
  try {
    window.localStorage.setItem(KEY, language);
  } catch {}
  listeners.forEach((listener) => listener());
}

export function useLanguage() {
  const language = useSyncExternalStore(subscribe, read, () => defaultLanguage);
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  return [language, setLanguage] as const;
}
