import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Paragraph } from "@/components/ui/paragraph";
import { useFormatters } from "@/i18n/use-formatters";
import { type WeightEntry } from "@/records/weights/weight-list";

type WeightLatestProps = { entry: WeightEntry };

/** 最新の体重と、前回からの差 */
export const WeightLatest = (props: WeightLatestProps) => {
  const { t } = useTranslation();
  const { formatDate, formatNumber, formatDiff } = useFormatters();
  const { record, diffKg } = props.entry;

  return (
    <View className="gap-1">
      <View className="flex-row flex-wrap items-baseline gap-2.5">
        <Text className="font-number text-[44px] text-foreground">{formatNumber(record.weightKg)}</Text>
        <Text className="font-rounded-bold text-lg text-foreground-sub">kg</Text>
        {diffKg !== null && (
          <View className="rounded-full bg-weight-soft px-2.5 py-1">
            <Text className="font-rounded-bold text-[11px] text-weight">
              {t("weight.vsLast", { diff: formatDiff(diffKg) })}
            </Text>
          </View>
        )}
      </View>
      <Paragraph text={t("weight.loggedOn", { date: formatDate(record.measuredOn) })} variant="note" />
    </View>
  );
};
