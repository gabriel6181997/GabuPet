import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Paragraph } from "@/components/ui/paragraph";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SectionTitle } from "@/components/ui/section-title";
import { WeightChartCard } from "@/components/weights/weight-chart-card";
import { WeightRow } from "@/components/weights/weight-row";
import { useToday } from "@/hooks/use-today";
import { useFormatters } from "@/i18n/use-formatters";
import { usePetRecords } from "@/records/use-pet-records";
import { getWeightEntries } from "@/records/weights/weight-list";

const handleAddPress = () => {
  router.push("/weights/new");
};

const WeightsScreen = () => {
  const { t } = useTranslation();
  const { formatRecentDate, formatNumber, formatDiff } = useFormatters();
  const { weights } = usePetRecords();
  const entries = getWeightEntries(weights);
  const today = useToday();
  const latest = entries.at(0);
  const hasVetVisitRecord = weights.some((record) => {
    return record.vetNoteId !== null;
  });

  return (
    <Screen
      header={
        <ScreenHeader actionLabel={t("common.addWithPlus")} title={t("weight.title")} onActionPress={handleAddPress} />
      }
    >
      {latest === undefined ? (
        <EmptyState />
      ) : (
        <>
          <View className="gap-1">
            <View className="flex-row flex-wrap items-baseline gap-2.5">
              <Text className="font-number text-[44px] text-foreground">{formatNumber(latest.record.weightKg)}</Text>
              <Text className="font-rounded-bold text-lg text-foreground-sub">kg</Text>
              {latest.diffKg !== null && (
                <View className="rounded-full bg-weight-soft px-2.5 py-1">
                  <Text className="font-rounded-bold text-[11px] text-weight">
                    {t("weight.vsLast", { diff: formatDiff(latest.diffKg) })}
                  </Text>
                </View>
              )}
            </View>
            <Paragraph
              text={t("weight.loggedOn", { date: formatRecentDate(latest.record.measuredOn, today) })}
              variant="note"
            />
          </View>
          <WeightChartCard records={weights} />
          <SectionTitle title={t("records.title")} />
          <Card className="gap-0 py-1">
            {entries.map((entry, index) => {
              // 通院メモから作った体重は、元の通院メモで直す
              const handlePress = () => {
                if (entry.record.vetNoteId === null) {
                  router.push({ pathname: "/weights/[weightId]", params: { weightId: entry.record.id } });
                } else {
                  router.push({ pathname: "/vet-notes/[noteId]", params: { noteId: entry.record.vetNoteId } });
                }
              };

              return (
                <WeightRow
                  key={entry.record.id}
                  today={today}
                  entry={entry}
                  isFirst={index === 0}
                  onPress={handlePress}
                />
              );
            })}
          </Card>
          {hasVetVisitRecord && <Paragraph text={t("weight.fromVetVisitHint")} variant="note" />}
        </>
      )}
    </Screen>
  );
};

export default WeightsScreen;
