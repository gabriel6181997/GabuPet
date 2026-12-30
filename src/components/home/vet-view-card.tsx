import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import { Icon } from "@/components/ui/icon";

const handlePress = () => {
  router.push("/vet-view");
};

/** ホームから「獣医師に見せる画面」を開くカード */
export const VetViewCard = () => {
  const { t } = useTranslation();

  return (
    <Pressable
      accessibilityRole="button"
      className="flex-row items-center gap-3 rounded-[20px] bg-foreground p-4 active:opacity-80"
      onPress={handlePress}
    >
      <View className="size-11 items-center justify-center rounded-[14px] bg-white/15">
        <Icon name="stethoscope" size={22} colorClassName="accent-white" />
      </View>
      <View className="flex-1 gap-0.5">
        <Text className="font-rounded-black text-[15px] text-white">{t("home.vetView")}</Text>
        <Text className="font-rounded-medium text-xs text-white/85">{t("home.vetViewSub")}</Text>
      </View>
      <Icon name="chevronRight" size={20} colorClassName="accent-white" />
    </Pressable>
  );
};
