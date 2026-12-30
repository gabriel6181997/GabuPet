import { getLocales } from "expo-localization";
import { createInstance } from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import ja from "./locales/ja.json";

export type Language = "ja" | "en";

// 英語にキーの書き忘れがあると、ここで型エラーになる
const resources = {
  ja: { translation: ja },
  en: { translation: en satisfies typeof ja },
};

/** 日本語なら日本語、それ以外は英語にする */
export const toSupportedLanguage = (languageCode: string | null): Language => {
  return languageCode === "ja" ? "ja" : "en";
};

export const i18n = createInstance();

i18n.use(initReactI18next).init({
  resources,
  lng: toSupportedLanguage(getLocales()[0].languageCode),
  fallbackLng: "en",
  interpolation: {
    // React Native の Text は HTML として解釈しないので、エスケープは要らない
    escapeValue: false,
  },
});
