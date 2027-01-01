import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { PreventiveCard } from "@/components/medicines/preventive-card";
import { EmptyState } from "@/components/ui/empty-state";
import { useToday } from "@/hooks/use-today";
import { toggleGivenToday } from "@/records/medicines/preventive-schedule";
import { useRecords } from "@/records/records-provider";
import { usePetRecords } from "@/records/use-pet-records";

const handleAddPress = () => {
  router.push({ pathname: "/medicines/new", params: { tab: "preventive" } });
};

/** 予防薬の一覧（14）。押したカードが動かないように、予定日順ではなく追加した順に並べる */
export const PreventiveList = () => {
  const { t } = useTranslation();
  const today = useToday();
  const { preventives: collection } = useRecords();
  const { preventives } = usePetRecords();

  if (preventives.length === 0) {
    return (
      <EmptyState
        actionLabel={t("medicine.addPreventive")}
        message={t("medicine.noItems")}
        onActionPress={handleAddPress}
      />
    );
  }

  return preventives.map((preventive) => {
    const handlePress = () => {
      router.push({ pathname: "/medicines/[medicineId]", params: { medicineId: preventive.id } });
    };

    const handleTodayPress = () => {
      return collection.update(toggleGivenToday(preventive, today));
    };

    return (
      <PreventiveCard
        key={preventive.id}
        preventive={preventive}
        onPress={handlePress}
        onTodayPress={handleTodayPress}
      />
    );
  });
};
