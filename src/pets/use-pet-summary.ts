import { useTranslation } from "react-i18next";

import { type Pet } from "./pet";
import { useAgeText } from "./use-age-text";

/** 「猫・メス・7歳」の形の説明 */
export const usePetSummary = (pet: Pet) => {
  const { t } = useTranslation();
  const getAgeText = useAgeText();

  return t("pet.summary", {
    species: pet.species === "cat" ? t("pet.cat") : t("pet.dog"),
    sex: pet.sex === "male" ? t("pet.male") : t("pet.female"),
    age: getAgeText(pet.birthDate),
  });
};
