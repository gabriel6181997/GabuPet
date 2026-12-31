import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { PetAvatar } from "@/components/pets/pet-avatar";
import { useFormatters } from "@/i18n/use-formatters";
import { getBreedLabel } from "@/pets/breeds";
import { type Pet } from "@/pets/pet";
import { speciesStyles } from "@/pets/species-styles";
import { usePetSummary } from "@/pets/use-pet-summary";

type PetProfileCardProps = {
  pet: Pet;
  /** 飼い主の名前。まだわからないときは null */
  ownerName: string | null;
};

const detailClassName = "font-rounded-bold text-xs leading-[18px] text-foreground-sub";

/** 獣医師に見せる画面の、ペットと飼い主の紹介 */
export const PetProfileCard = (props: PetProfileCardProps) => {
  const { t } = useTranslation();
  const { formatDate } = useFormatters();
  const pet = props.pet;
  const summary = usePetSummary(pet);
  const breed = pet.breedOther ?? getBreedLabel(t, pet.species, pet.breed);

  return (
    <View className={`flex-row items-center gap-3.5 rounded-[20px] p-4 ${speciesStyles[pet.species].background}`}>
      <PetAvatar isOnColor pet={pet} size="regular" />
      <View className="flex-1 gap-0.5">
        <Text className="font-rounded-black text-[22px] text-foreground">{pet.name}</Text>
        <Text className={detailClassName}>
          {t("pet.ageWithBirthday", { age: summary, birthday: formatDate(pet.birthDate) })}
        </Text>
        <Text className={detailClassName}>
          {pet.coatColor === null ? breed : [breed, pet.coatColor].join(t("common.separator"))}
        </Text>
        {props.ownerName !== null && (
          <Text className={detailClassName}>{t("vetView.owner", { name: props.ownerName })}</Text>
        )}
      </View>
    </View>
  );
};
