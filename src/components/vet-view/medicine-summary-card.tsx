import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { SectionCard } from "@/components/vet-notes/section-card";
import { useToday } from "@/hooks/use-today";
import { useFormatters } from "@/i18n/use-formatters";
import { getPreventiveStatus } from "@/records/medicines/preventive-schedule";
import { isTreatmentCompleted } from "@/records/medicines/treatment-schedule";
import { useMedicineLabels } from "@/records/medicines/use-medicine-labels";
import { type Preventive, type Treatment } from "@/records/models";

type MedicineSummaryCardProps = {
  preventives: readonly Preventive[];
  treatments: readonly Treatment[];
};

/** 今あげているお薬。終わった治療薬は出さない */
export const MedicineSummaryCard = (props: MedicineSummaryCardProps) => {
  const { t } = useTranslation();
  const { formatRecentDate } = useFormatters();
  const { getIntervalOptionLabel, getTreatmentDescription } = useMedicineLabels();
  const today = useToday();

  const rows = [
    ...props.treatments
      .filter((treatment) => {
        return !isTreatmentCompleted(treatment, today);
      })
      .map((treatment) => {
        return { id: treatment.id, name: treatment.name, description: getTreatmentDescription(treatment) };
      }),
    ...props.preventives.map((preventive) => {
      return {
        id: preventive.id,
        name: preventive.name,
        description: t("medicine.lastWithInterval", {
          interval: getIntervalOptionLabel(preventive.intervalMonths),
          date: formatRecentDate(getPreventiveStatus(preventive, today).lastGivenOn, today),
        }),
      };
    }),
  ];

  return (
    <SectionCard title={t("medicine.title")} tone="medicine">
      {rows.length === 0 && (
        <Text className="font-rounded-medium text-[13px] text-foreground-muted">{t("medicine.noItems")}</Text>
      )}
      {rows.map((row) => {
        return (
          <View key={row.id} className="gap-0.5">
            <Text className="font-rounded-black text-sm text-foreground">{row.name}</Text>
            <Text className="font-rounded-bold text-xs text-foreground-sub">{row.description}</Text>
          </View>
        );
      })}
    </SectionCard>
  );
};
