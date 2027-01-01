import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { FlatList, View } from "react-native";

import { Paragraph } from "@/components/ui/paragraph";
import { SectionTitle } from "@/components/ui/section-title";
import { WeightChartCard } from "@/components/weights/weight-chart-card";
import { WeightLatest } from "@/components/weights/weight-latest";
import { WeightRow } from "@/components/weights/weight-row";
import { type VetVisit, type WeightRecord } from "@/records/models";
import { getWeightEntries, type WeightEntry } from "@/records/weights/weight-list";

type WeightListProps = {
  /** 1件以上 */
  weights: readonly WeightRecord[];
  vetVisits: readonly VetVisit[];
};

const getKey = (entry: WeightEntry) => {
  return entry.record.id;
};

/** 最新の体重・グラフ・記録の一覧。何年分もあると全部の行を作るのに時間がかかるので、見える分だけを作る */
export const WeightList = (props: WeightListProps) => {
  const { t } = useTranslation();
  const entries = getWeightEntries(props.weights);
  const hasVetVisit = props.weights.some((record) => {
    return record.vetVisitId !== null;
  });

  // 通院メモから作った体重は、元の通院メモで直す
  const handleRowPress = (record: WeightRecord) => {
    const visit = props.vetVisits.find((other) => {
      return other.id === record.vetVisitId;
    });

    if (visit) {
      router.push({ pathname: "/vet-notes/[noteId]", params: { noteId: visit.vetNoteId } });
    } else {
      router.push({ pathname: "/weights/[weightId]", params: { weightId: record.id } });
    }
  };

  return (
    <FlatList
      ListFooterComponent={
        hasVetVisit ? (
          <View className="pt-4">
            <Paragraph text={t("weight.fromVetVisitHint")} variant="note" />
          </View>
        ) : undefined
      }
      ListHeaderComponent={
        <View className="gap-4 pb-4">
          <WeightLatest entry={entries[0]} />
          <WeightChartCard records={props.weights} />
          <SectionTitle title={t("records.title")} />
        </View>
      }
      className="flex-1"
      contentContainerClassName="px-6 pt-2 pb-safe-offset-6"
      data={entries}
      keyExtractor={getKey}
      renderItem={(info) => {
        return (
          <WeightRow
            entry={info.item}
            isFirst={info.index === 0}
            isLast={info.index === entries.length - 1}
            onPress={handleRowPress}
          />
        );
      }}
    />
  );
};
