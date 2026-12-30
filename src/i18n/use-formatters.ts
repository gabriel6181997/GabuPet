import { useMemo } from "react";

import { createFormatters } from "./formatters";
import { useLanguage } from "./language-provider";

export const useFormatters = () => {
  const { language } = useLanguage();

  return useMemo(() => {
    return createFormatters(language);
  }, [language]);
};
