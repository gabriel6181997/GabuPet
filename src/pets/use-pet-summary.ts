import { useTranslation } from "react-i18next";

import { useToday } from "@/hooks/use-today";
import { getAge } from "@/utils/date";

import { type Pet } from "./pet";

/** 「猫・メス・7歳」の形の説明 */
export const usePetSummary = (pet: Pet) => {
  const { t } = useTranslation();
  const today = useToday();

  return t("pet.summary", {
    species: pet.species === "cat" ? t("pet.cat") : t("pet.dog"),
    sex: pet.sex === "male" ? t("pet.male") : t("pet.female"),
    age: t("pet.age", { count: getAge(pet.birthDate, today) }),
  });
};
