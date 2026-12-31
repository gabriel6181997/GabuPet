import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

type LastNextTilesProps = {
  last: string;
  next: string;
  /** 渡すと、「前回」が押せるようになる */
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
        accessibilityLabel={`${t("common.last")} ${props.last}`}
        accessibilityRole={isLastPressable ? "button" : undefined}
        className="flex-1 gap-1 rounded-[14px] bg-surface-muted px-3 py-2.5 active:opacity-60"
        disabled={!isLastPressable}
        onPress={props.onLastPress}
      >
        <Text className={labelClassName}>{t("common.last")}</Text>
        <Text className={valueClassName}>{props.last}</Text>
      </Pressable>
      <View className="flex-1 gap-1 rounded-[14px] bg-surface-muted px-3 py-2.5">
        <Text className={labelClassName}>{t("common.next_due")}</Text>
        <Text className={valueClassName}>{props.next}</Text>
      </View>
    </View>
  );
};
