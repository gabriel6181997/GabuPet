import { useTranslation } from "react-i18next";

import { useToday } from "@/hooks/use-today";
import { getAgeInMonths } from "@/utils/date";

import { type Pet } from "./pet";

/** 「猫・メス・7歳」の形の説明。1歳になるまでは月数を出す */
export const usePetSummary = (pet: Pet) => {
  const { t } = useTranslation();
  const today = useToday();
  const ageInMonths = getAgeInMonths(pet.birthDate, today);

  return t("pet.summary", {
    species: pet.species === "cat" ? t("pet.cat") : t("pet.dog"),
    sex: pet.sex === "male" ? t("pet.male") : t("pet.female"),
    age:
      ageInMonths < 12
        ? t("pet.ageMonths", { count: ageInMonths })
        : t("pet.age", { count: Math.floor(ageInMonths / 12) }),
  });
};
