import { useTranslation } from "react-i18next";
import { type ImageSourcePropType, Text, View } from "react-native";

import { Icon } from "@/components/ui/icon";
import { PhotoSourceButtons } from "@/components/vaccines/photo-source-buttons";

type ScanCardProps = { onPick: (photo: ImageSourcePropType) => void };

/** 証明書を撮って自動で入力する枠と、「または手で入力」の区切り */
export const ScanCard = (props: ScanCardProps) => {
  const { t } = useTranslation();

  return (
    <>
      <View className="gap-3 rounded-[20px] bg-vaccine-soft p-4">
        <View className="flex-row items-center gap-3">
          <View className="size-11 items-center justify-center rounded-[14px] bg-surface">
            <Icon name="camera" size={22} colorClassName="accent-vaccine" />
          </View>
          <View className="flex-1 gap-0.5">
            <Text className="font-rounded-black text-[15px] text-foreground">{t("vaccine.scan.title")}</Text>
            <Text className="font-rounded-medium text-xs text-foreground-sub">{t("vaccine.scan.lead")}</Text>
          </View>
        </View>
        <PhotoSourceButtons onPick={props.onPick} />
      </View>
      <View className="flex-row items-center gap-2.5">
        <View className="h-px flex-1 bg-border" />
        <Text className="font-rounded-bold text-xs text-foreground-muted">{t("vaccine.scan.orManual")}</Text>
        <View className="h-px flex-1 bg-border" />
      </View>
    </>
  );
};
