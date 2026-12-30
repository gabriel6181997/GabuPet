import { useLocales } from "expo-localization";
import { useEffect } from "react";

import { getDeviceLanguage, i18n } from "./index";

/** Android ではアプリを開いたまま端末の言語を変えられるので、変わったら表示も合わせる */
export const useSyncDeviceLanguage = () => {
  const locales = useLocales();

  useEffect(() => {
    const language = getDeviceLanguage();

    if (i18n.language !== language) {
      i18n.changeLanguage(language);
    }
  }, [locales]);
};
