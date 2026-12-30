import { useTranslation } from "react-i18next";

import { useToday } from "@/hooks/use-today";
import { type DateString, getAgeInMonths } from "@/utils/date";

/** 「7歳」の形の年齢を作る関数を返す。1歳になるまでは月数を出す */
export const useAgeText = () => {
  const { t } = useTranslation();
  const today = useToday();

  return (birthDate: DateString) => {
    const ageInMonths = getAgeInMonths(birthDate, today);

    return ageInMonths < 12
      ? t("pet.ageMonths", { count: Math.max(0, ageInMonths) })
      : t("pet.age", { count: Math.floor(ageInMonths / 12) });
  };
};
