import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import { Icon } from "@/components/ui/icon";

type FirstVisitCardProps = { onPress: () => void };

/** 通院メモがまだないカルテに出す、通院メモへの案内 */
export const FirstVisitCard = (props: FirstVisitCardProps) => {
  const { t } = useTranslation();

  return (
    <Pressable
      accessibilityRole="button"
      className="flex-row items-center gap-3 rounded-[20px] border-[1.5px] border-dashed border-vaccine bg-surface p-4 active:bg-surface-muted"
      onPress={props.onPress}
    >
      <View className="size-10 items-center justify-center rounded-xl bg-vaccine-soft">
        <Icon name="stethoscope" size={20} colorClassName="accent-vaccine" />
      </View>
      <View className="flex-1 gap-0.5">
        <Text className="font-rounded-black text-[15px] text-foreground">{t("vetNote.visit.title")}</Text>
        <Text className="font-rounded-medium text-xs text-foreground-muted">{t("vetNote.visit.lead")}</Text>
      </View>
      <Icon name="chevronRight" size={20} colorClassName="accent-foreground-muted" />
    </Pressable>
  );
};
