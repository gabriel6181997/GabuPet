import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";

import { Card } from "@/components/ui/card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { WeightChart } from "@/components/weights/weight-chart";
import { useToday } from "@/hooks/use-today";
import { type WeightRecord } from "@/records/models";
import { sortWeights } from "@/records/weights/weight-list";
import { addMonths } from "@/utils/date";

type WeightChartCardProps = { records: readonly WeightRecord[] };

const rangeMonths = { "3m": 3, "6m": 6, "1y": 12, all: null } as const;

type Range = keyof typeof rangeMonths;

/** 期間の切り替えと、体重のグラフ */
export const WeightChartCard = (props: WeightChartCardProps) => {
  const { t } = useTranslation();
  const today = useToday();
  const [range, setRange] = useState<Range>("6m");
  const months = rangeMonths[range];
  const from = months === null ? null : addMonths(today, -months);
  const records = sortWeights(props.records).filter((record) => {
    return from === null || record.measuredOn >= from;
  });

  const handleRangeChange = (nextRange: Range) => {
    setRange(nextRange);
  };

  return (
    <>
      <SegmentedControl
        accessibilityLabel={t("weight.title")}
        options={[
          { value: "3m", label: t("weight.range3m") },
          { value: "6m", label: t("weight.range6m") },
          { value: "1y", label: t("weight.range1y") },
          { value: "all", label: t("common.all") },
        ]}
        value={range}
        onChange={handleRangeChange}
      />
      <Card className="px-3">
        {records.length === 0 ? (
          <Text className="py-12 text-center font-rounded-bold text-[13px] text-foreground-sub">
            {t("weight.noRecordsInRange")}
          </Text>
        ) : (
          <WeightChart
            accessibilityLabel={months === null ? t("weight.chartLabelAll") : t("weight.chartLabel", { months })}
            records={records}
          />
        )}
      </Card>
    </>
  );
};
