import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Image, Pressable, Text, View } from "react-native";

import { useFormatters } from "@/i18n/use-formatters";
import { type Pet } from "@/pets/pet";
import { speciesStyles } from "@/pets/species-styles";
import { usePetSummary } from "@/pets/use-pet-summary";

type PetCardProps = {
  pet: Pet;
  /** 体重の記録がないときは null */
  latestWeightKg: number | null;
};

/** ホームの一番上の、ペットの紹介。押すとプロフィールを開く */
export const PetCard = (props: PetCardProps) => {
  const { t } = useTranslation();
  const { formatNumber } = useFormatters();
  const summary = usePetSummary(props.pet);
  const speciesStyle = speciesStyles[props.pet.species];

  const handlePress = () => {
    router.push({ pathname: "/pets/[petId]", params: { petId: props.pet.id } });
  };

  return (
    <Pressable
      accessibilityRole="button"
      className={`flex-row items-center gap-3 rounded-[20px] py-4 pr-4 pl-5 active:opacity-80 ${speciesStyle.background}`}
      onPress={handlePress}
    >
      <View className="flex-1 gap-1.5">
        <Text className="font-rounded-black text-[22px] text-foreground">{props.pet.name}</Text>
        <Text className="font-rounded-bold text-[13px] text-foreground-sub">{summary}</Text>
        {props.latestWeightKg !== null && (
          <View className="flex-row flex-wrap items-center gap-x-1.5">
            <Text className="font-rounded-bold text-xs text-foreground-sub">{t("pet.latestWeight")}</Text>
            <Text className={`font-rounded-black text-lg ${speciesStyle.text}`}>
              {t("common.kg", { value: formatNumber(props.latestWeightKg) })}
            </Text>
          </View>
        )}
      </View>
      {props.pet.photo && (
        <Image accessible={false} className="h-26 w-25 rounded-2xl" resizeMode="contain" source={props.pet.photo} />
      )}
    </Pressable>
  );
};
