import { useLocales } from "expo-localization";
import { createContext, type PropsWithChildren, use, useEffect } from "react";
import { I18nextProvider } from "react-i18next";

import { useStoredValue } from "@/hooks/use-stored-value";

import { i18n, type Language, toSupportedLanguage } from "./index";

/** 設定で選ぶ言語。device は端末の設定に合わせる */
export type LanguagePreference = "device" | Language;

type LanguageContextValue = {
  preference: LanguagePreference;
  setPreference: (preference: LanguagePreference) => void;
  /** 今、表示している言語 */
  language: Language;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

const isLanguagePreference = (stored: string): stored is LanguagePreference => {
  return stored === "device" || stored === "ja" || stored === "en";
};

export const LanguageProvider = (props: PropsWithChildren) => {
  const {
    value: preference,
    setValue: setPreference,
    isLoaded,
  } = useStoredValue<LanguagePreference>("languagePreference", "device", isLanguagePreference);
  // Android ではアプリを開いたまま端末の言語を変えられる。変わるとここが描き直される
  const [deviceLocale] = useLocales();
  const language = preference === "device" ? toSupportedLanguage(deviceLocale.languageCode) : preference;

  useEffect(() => {
    if (i18n.language !== language) {
      i18n.changeLanguage(language);
    }
  }, [language]);

  // 選んだ言語を読み込む前に描くと、別の言語が一瞬見えてしまう
  if (!isLoaded) {
    return null;
  }

  return (
    <LanguageContext value={{ preference, setPreference, language }}>
      <I18nextProvider i18n={i18n}>{props.children}</I18nextProvider>
    </LanguageContext>
  );
};

export const useLanguage = () => {
  const context = use(LanguageContext);

  if (!context) {
    throw new Error("useLanguage は LanguageProvider の中で使ってください");
  }

  return context;
};
