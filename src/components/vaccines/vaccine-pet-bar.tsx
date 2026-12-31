import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { PetAvatar } from "@/components/pets/pet-avatar";
import { type Pet } from "@/pets/pet";

type VaccinePetBarProps = { pet: Pet };

/** どのペットのワクチンを見ているか。犬と猫で選べる種類が変わるので、上に出しておく */
export const VaccinePetBar = (props: VaccinePetBarProps) => {
  const { t } = useTranslation();
  const isDog = props.pet.species === "dog";

  return (
    <View className="flex-row items-center gap-2.5 rounded-2xl border border-border bg-surface px-2.5 py-2.5">
      <PetAvatar pet={props.pet} size="small" />
      <Text className="flex-1 font-rounded-bold text-sm text-foreground">
        {t("pet.nameWithSpecies", { name: props.pet.name, species: isDog ? t("pet.dog") : t("pet.cat") })}
      </Text>
      <Text className="shrink pr-1 font-rounded-bold text-[11px] text-foreground-muted">
        {isDog ? t("vaccine.showingDog") : t("vaccine.showingCat")}
      </Text>
    </View>
  );
};
