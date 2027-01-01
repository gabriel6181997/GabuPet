import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { RecordsGate } from "@/components/records/records-gate";
import { EmptyState } from "@/components/ui/empty-state";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { WeightList } from "@/components/weights/weight-list";
import { type RecordKind } from "@/records/record-queries";
import { usePetRecords } from "@/records/use-pet-records";
import { useRecordsStatus } from "@/records/use-records-status";

const kinds: readonly RecordKind[] = ["weights", "vetVisits"];

const handleAddPress = () => {
  router.push("/weights/new");
};

const WeightsScreen = () => {
  const { t } = useTranslation();
  const { weights, vetVisits } = usePetRecords();
  const { status } = useRecordsStatus(kinds);
  const hasList = status === "ready" && weights.length > 0;

  return (
    <Screen
      hasOwnScroll={hasList}
      header={
        <ScreenHeader actionLabel={t("common.addWithPlus")} title={t("weight.title")} onActionPress={handleAddPress} />
      }
    >
      {hasList ? (
        <WeightList vetVisits={vetVisits} weights={weights} />
      ) : (
        <RecordsGate kinds={kinds}>
          <EmptyState actionLabel={t("grooming.addRecord")} onActionPress={handleAddPress} />
        </RecordsGate>
      )}
    </Screen>
  );
};

export default WeightsScreen;
