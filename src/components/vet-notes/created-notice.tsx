import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

type CreatedNoticeProps = {
  onLogPress: () => void;
  onLaterPress: () => void;
};

/** カルテを作った直後に、今日の体調の記録をすすめる（22a） */
export const CreatedNotice = (props: CreatedNoticeProps) => {
  const { t } = useTranslation();

  return (
    <View className="gap-3 rounded-[20px] bg-vaccine-soft p-4">
      <View className="flex-row items-center gap-2.5">
        <View className="size-8 items-center justify-center rounded-full bg-surface">
          <Icon name="check" size={18} colorClassName="accent-vaccine" />
        </View>
        <View className="flex-1 gap-0.5">
          <Text className="font-rounded-black text-[15px] text-vaccine">{t("vetNote.created")}</Text>
          <Text className="font-rounded-medium text-xs text-vaccine">{t("vetNote.createdLead")}</Text>
        </View>
      </View>
      <Button label={t("vetNote.logTodayToo")} onPress={props.onLogPress} />
      <Pressable
        accessibilityRole="button"
        className="min-h-9 justify-center self-center px-3 active:opacity-60"
        hitSlop={4}
        onPress={props.onLaterPress}
      >
        <Text className="font-rounded-bold text-[13px] text-vaccine">{t("vetNote.maybeLater")}</Text>
      </Pressable>
    </View>
  );
};
