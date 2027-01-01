import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { ExpandableText } from "@/components/ui/expandable-text";

type MainConcernProps = { text: string };

/** 一番気になること（通院の理由） */
export const MainConcern = (props: MainConcernProps) => {
  const { t } = useTranslation();

  return (
    <View className="gap-1">
      <Text className="font-rounded-bold text-xs text-primary">{t("vetNote.mainConcern")}</Text>
      <ExpandableText
        className="font-rounded-black text-[22px] leading-[31px] text-foreground"
        lines={3}
        text={props.text}
      />
    </View>
  );
};
