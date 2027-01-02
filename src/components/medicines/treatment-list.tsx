import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { TreatmentCard } from "@/components/medicines/treatment-card";
import { ExactAlarmRow } from "@/components/notifications/exact-alarm-row";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { SectionTitle } from "@/components/ui/section-title";
import { useToday } from "@/hooks/use-today";
import { isTreatmentCompleted, toggleDose } from "@/records/medicines/treatment-schedule";
import { useMedicineLabels } from "@/records/medicines/use-medicine-labels";
import { useRecords } from "@/records/records-provider";
import { type TreatmentSlot } from "@/records/types";
import { usePetRecords } from "@/records/use-pet-records";
import { toTimeString } from "@/utils/time";

const openTreatment = (treatmentId: string) => {
  router.push({ pathname: "/medicines/[medicineId]", params: { medicineId: treatmentId } });
};

const handleAddPress = () => {
  router.push({ pathname: "/medicines/new", params: { tab: "treatment" } });
};

/** 治療薬の一覧（15）。終了日を過ぎたものは「終わったお薬」に分ける */
export const TreatmentList = () => {
  const { t } = useTranslation();
  const today = useToday();
  const { getTreatmentDescription } = useMedicineLabels();
  const { treatments: collection } = useRecords();
  const { treatments } = usePetRecords();
  const activeTreatments = treatments.filter((treatment) => {
    return !isTreatmentCompleted(treatment, today);
  });
  const completedTreatments = treatments.filter((treatment) => {
    return isTreatmentCompleted(treatment, today);
  });

  return (
    <>
      {activeTreatments.some((treatment) => {
        return treatment.isReminderEnabled;
      }) && <ExactAlarmRow />}
      {activeTreatments.length === 0 && (
        <EmptyState
          actionLabel={t("medicine.addTreatment")}
          message={t("medicine.noItems")}
          onActionPress={handleAddPress}
        />
      )}
      {activeTreatments.map((treatment) => {
        const handlePress = () => {
          openTreatment(treatment.id);
        };

        const handleDosePress = (slot: TreatmentSlot) => {
          return collection.update(toggleDose(treatment, slot, today, toTimeString(new Date())));
        };

        return (
          <TreatmentCard key={treatment.id} treatment={treatment} onDosePress={handleDosePress} onPress={handlePress} />
        );
      })}
      {completedTreatments.length > 0 && <SectionTitle title={t("medicine.completed")} />}
      {completedTreatments.map((treatment) => {
        const handlePress = () => {
          openTreatment(treatment.id);
        };

        return (
          <Card key={treatment.id} className="flex-row items-center rounded-[18px] p-3.5" onPress={handlePress}>
            <View className="size-11 items-center justify-center rounded-[14px] bg-surface-muted">
              <Icon name="medicine" size={22} colorClassName="accent-foreground-sub" />
            </View>
            <View className="flex-1 gap-0.5">
              <Text className="font-rounded-bold text-[15px] text-foreground" numberOfLines={2}>
                {treatment.name}
              </Text>
              <Text className="font-rounded-medium text-xs text-foreground-muted" numberOfLines={2}>
                {getTreatmentDescription(treatment)}
              </Text>
            </View>
            <Icon name="chevronRight" size={20} colorClassName="accent-foreground-muted" />
          </Card>
        );
      })}
    </>
  );
};
