import { useTranslation } from "react-i18next";

import { useFormatters } from "@/i18n/use-formatters";
import { type DateString } from "@/utils/date";

import { useAgeText } from "./use-age-text";

/** 「2019年5月10日（7歳）」の形の生年月日を作る関数を返す */
export const useBirthdayText = () => {
  const { t } = useTranslation();
  const { formatDate } = useFormatters();
  const getAgeText = useAgeText();

  return (birthDate: DateString) => {
    return t("pet.birthdayWithAge", { birthday: formatDate(birthDate), age: getAgeText(birthDate) });
  };
};
