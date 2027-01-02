import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

type LastNextTilesProps = {
  last: string;
  next: string;
  /** 渡すと、「前回」に「編集」がつき、押せるようになる */
  onLastPress?: () => void;
};

const labelClassName = "font-rounded-bold text-[11px] text-foreground-sub";
const valueClassName = "font-rounded-black text-sm text-foreground";

/** お薬・お手入れのカードの「前回」と「次回」 */
export const LastNextTiles = (props: LastNextTilesProps) => {
  const { t } = useTranslation();
  const isLastPressable = props.onLastPress !== undefined;

  return (
    <View className="flex-row gap-2.5">
      <Pressable
        accessibilityLabel={`${t("common.last")} ${props.last}${isLastPressable ? ` ${t("common.edit")}` : ""}`}
        accessibilityRole={isLastPressable ? "button" : undefined}
        className="flex-1 flex-row items-center gap-2 rounded-[14px] bg-surface-muted px-3 py-2.5 active:opacity-60"
        disabled={!isLastPressable}
        onPress={props.onLastPress}
      >
        <View className="flex-1 gap-1">
          <Text className={labelClassName}>{t("common.last")}</Text>
          <Text className={valueClassName}>{props.last}</Text>
        </View>
        {isLastPressable && <Text className="font-rounded-bold text-[13px] text-primary">{t("common.edit")}</Text>}
      </Pressable>
      <View className="flex-1 gap-1 rounded-[14px] bg-surface-muted px-3 py-2.5">
        <Text className={labelClassName}>{t("common.next_due")}</Text>
        <Text className={valueClassName}>{props.next}</Text>
      </View>
    </View>
  );
};
