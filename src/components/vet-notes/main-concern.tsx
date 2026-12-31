import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

type MainConcernProps = { text: string };

/** 一番気になること（通院の理由） */
export const MainConcern = (props: MainConcernProps) => {
  const { t } = useTranslation();

  return (
    <View className="gap-1">
      <Text className="font-rounded-bold text-xs text-primary">{t("vetNote.mainConcern")}</Text>
      <Text className="font-rounded-black text-[22px] leading-[31px] text-foreground">{props.text}</Text>
    </View>
  );
};
