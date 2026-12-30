import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import { PetAvatar } from "@/components/pets/pet-avatar";
import { Icon } from "@/components/ui/icon";
import { type Pet } from "@/pets/pet";

type HomeHeaderProps = { pet: Pet };

const handleSwitchPress = () => {
  router.push("/pet-switch");
};

const handleNotificationsPress = () => {
  router.push("/notifications");
};

/** ホームの上の、ペットの切り替えと通知のボタン */
export const HomeHeader = (props: HomeHeaderProps) => {
  const { t } = useTranslation();

  return (
    <View className="flex-row items-center justify-between gap-3 bg-background px-5 pt-safe-offset-2 pb-2">
      <Pressable
        accessibilityLabel={t("pet.switchPetLabel", { name: props.pet.name })}
        accessibilityRole="button"
        className="shrink flex-row items-center gap-2 rounded-full border border-border bg-surface py-1 pr-3 pl-1 active:bg-surface-muted"
        onPress={handleSwitchPress}
      >
        <PetAvatar pet={props.pet} size="small" />
        <Text className="shrink font-rounded-black text-base text-foreground" numberOfLines={1}>
          {props.pet.name}
        </Text>
        <Icon name="chevronDown" size={18} colorClassName="accent-foreground-sub" />
      </Pressable>
      <Pressable
        accessibilityLabel={t("home.notificationSettingsButton")}
        accessibilityRole="button"
        className="size-11 items-center justify-center rounded-full border border-border bg-surface active:bg-surface-muted"
        onPress={handleNotificationsPress}
      >
        <Icon name="bell" size={22} colorClassName="accent-foreground" />
      </Pressable>
    </View>
  );
};
