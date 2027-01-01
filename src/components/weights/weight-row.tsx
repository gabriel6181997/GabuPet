import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import { Icon } from "@/components/ui/icon";
import { useFormatters } from "@/i18n/use-formatters";
import { type WeightRecord } from "@/records/models";
import { type WeightEntry } from "@/records/weights/weight-list";

type WeightRowProps = {
  entry: WeightEntry;
  isFirst: boolean;
  isLast: boolean;
  onPress: (record: WeightRecord) => void;
};

/** 体重の一覧の1行。最初と最後の行の角を丸め、全体で1枚のカードに見せる。何年分も並ぶので、日付にはいつも年をつける */
export const WeightRow = (props: WeightRowProps) => {
  const { t } = useTranslation();
  const { formatDate, formatNumber, formatDiff } = useFormatters();
  const { record, diffKg } = props.entry;

  const handlePress = () => {
    props.onPress(record);
  };

  return (
    <View
      className={`border-x border-border bg-surface px-4 ${props.isFirst ? "rounded-t-[20px] border-t pt-1" : ""} ${props.isLast ? "rounded-b-[20px] border-b pb-1" : ""}`}
    >
      <Pressable
        accessibilityRole="button"
        className={`min-h-13 flex-row items-center gap-2 py-3 active:opacity-60 ${props.isFirst ? "" : "border-t border-border"}`}
        onPress={handlePress}
      >
        <View className="flex-1 flex-row flex-wrap items-center gap-x-2 gap-y-1">
          <Text className="font-rounded-bold text-sm text-foreground-sub">{formatDate(record.measuredOn)}</Text>
          {record.vetVisitId !== null && (
            <View className="flex-row items-center gap-1 rounded-full bg-vet-note-soft px-2 py-0.5">
              <Icon name="stethoscope" size={12} colorClassName="accent-vet-note" />
              <Text className="font-rounded-bold text-[11px] text-vet-note">{t("weight.fromVetVisit")}</Text>
            </View>
          )}
        </View>
        {diffKg !== null && (
          <Text className="font-rounded-bold text-xs text-foreground-muted">{formatDiff(diffKg)}</Text>
        )}
        <Text className="font-rounded-black text-[15px] text-foreground">
          {t("common.kg", { value: formatNumber(record.weightKg) })}
        </Text>
        <Icon name="chevronRight" size={18} colorClassName="accent-foreground-muted" />
      </Pressable>
    </View>
  );
};
