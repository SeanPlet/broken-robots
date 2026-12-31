import type { Language } from "../../../components/LanguageList.tsx";

/** As the game's language settings list them (scripts/core/fetch_locale.gd). */
export const languages: readonly Language[] = [
  { code: "en", name: "English", english: "English", flag: "en" },
  { code: "de", name: "Deutsch", english: "German", flag: "de" },
  { code: "es", name: "Español", english: "Spanish", flag: "es_es" },
  { code: "fr", name: "Français", english: "French", flag: "fr" },
  {
    code: "pt-BR",
    name: "Português (Brasil)",
    english: "Portuguese (Brazil)",
    flag: "pt_br",
  },
  {
    code: "zh-Hans",
    name: "简体中文",
    english: "Simplified Chinese",
    flag: "badge_red",
    letter: "简",
  },
  { code: "ja", name: "日本語", english: "Japanese", flag: "ja" },
  { code: "ko", name: "한국어", english: "Korean", flag: "ko" },
];
