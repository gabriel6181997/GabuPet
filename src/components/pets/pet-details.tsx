import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { getBreedLabel } from "@/pets/breeds";
import { type Pet } from "@/pets/pet";
import { useBirthdayText } from "@/pets/use-birthday-text";

type PetDetailsProps = { pet: Pet };

/** 15桁の番号を、読みやすく3桁ずつ区切る */
const formatMicrochipNumber = (number: string) => {
  return number.replace(/(\d{3})(?=\d)/g, "$1 ");
};

/** プロフィールの一覧。入力していない任意の項目は出さない */
export const PetDetails = (props: PetDetailsProps) => {
  const { t } = useTranslation();
  const getBirthdayText = useBirthdayText();
  const pet = props.pet;
  const isCat = pet.species === "cat";

  const rows = [
    { label: t("petForm.species"), value: isCat ? t("pet.cat") : t("pet.dog") },
    { label: t("petForm.sex"), value: pet.sex === "male" ? t("pet.male") : t("pet.female") },
    {
      label: isCat ? t("petForm.breed") : t("petForm.breedDog"),
      value: pet.breedOther ?? getBreedLabel(t, pet.species, pet.breed),
    },
    { label: t("petForm.birthday"), value: getBirthdayText(pet.birthDate) },
    { label: t("petForm.coatColor"), value: pet.coatColor },
    { label: t("petForm.microchip"), value: pet.microchipNumber && formatMicrochipNumber(pet.microchipNumber) },
  ].filter((row) => {
    return row.value !== null;
  });

  return (
    <View className="rounded-[20px] border border-border bg-surface px-4 py-1">
      {rows.map((row, index) => {
        return (
          <View
            key={row.label}
            accessible
            className={`flex-row items-center justify-between gap-3 py-3.5 ${index > 0 ? "border-t border-border" : ""}`}
          >
            <Text className="font-rounded-bold text-[13px] text-foreground-sub">{row.label}</Text>
            <Text className="flex-1 text-right font-rounded-bold text-sm text-foreground">{row.value}</Text>
          </View>
        );
      })}
    </View>
  );
};
