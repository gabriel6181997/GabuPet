import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import { Icon } from "@/components/ui/icon";
import { useFormatters } from "@/i18n/use-formatters";
import { type WeightEntry } from "@/records/weights/weight-list";
import { type DateString } from "@/utils/date";

type WeightRowProps = {
  entry: WeightEntry;
  today: DateString;
  isFirst: boolean;
  onPress: () => void;
};

/** 体重の一覧の1行 */
export const WeightRow = (props: WeightRowProps) => {
  const { t } = useTranslation();
  const { formatRecentDate, formatNumber, formatDiff } = useFormatters();
  const { record, diffKg } = props.entry;

  return (
    <Pressable
      accessibilityRole="button"
      className={`min-h-13 flex-row items-center gap-2 py-3 active:opacity-60 ${props.isFirst ? "" : "border-t border-border"}`}
      onPress={props.onPress}
    >
      <View className="flex-1 flex-row flex-wrap items-center gap-x-2 gap-y-1">
        <Text className="font-rounded-bold text-sm text-foreground-sub">
          {formatRecentDate(record.measuredOn, props.today)}
        </Text>
        {record.vetNoteId !== null && (
          <View className="flex-row items-center gap-1 rounded-full bg-vet-note-soft px-2 py-0.5">
            <Icon name="stethoscope" size={12} colorClassName="accent-vet-note" />
            <Text className="font-rounded-bold text-[11px] text-vet-note">{t("weight.fromVetVisit")}</Text>
          </View>
        )}
      </View>
      {diffKg !== null && <Text className="font-rounded-bold text-xs text-foreground-muted">{formatDiff(diffKg)}</Text>}
      <Text className="font-rounded-black text-[15px] text-foreground">
        {t("common.kg", { value: formatNumber(record.weightKg) })}
      </Text>
      <Icon name="chevronRight" size={18} colorClassName="accent-foreground-muted" />
    </Pressable>
  );
};
