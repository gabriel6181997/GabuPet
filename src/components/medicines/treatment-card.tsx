import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";

import { DoseRow } from "@/components/medicines/dose-row";
import { MedicineCardHeader } from "@/components/medicines/medicine-card-header";
import { DueBadge } from "@/components/records/due-badge";
import { Card } from "@/components/ui/card";
import { ErrorMessage } from "@/components/ui/error-message";
import { useToday } from "@/hooks/use-today";
import { findDose } from "@/records/medicines/treatment-schedule";
import { useMedicineLabels } from "@/records/medicines/use-medicine-labels";
import { type Treatment } from "@/records/models";
import { type TreatmentSlot } from "@/records/types";
import { useInlineSave } from "@/records/use-inline-save";
import { useRecordLabels } from "@/records/use-record-labels";
import { type SaveErrorKey } from "@/supabase/request-error";

type TreatmentCardProps = {
  treatment: Treatment;
  onPress: () => void;
  onDosePress: (slot: TreatmentSlot) => Promise<SaveErrorKey | null>;
};

/** 治療薬のカード（15） */
export const TreatmentCard = (props: TreatmentCardProps) => {
  const { t } = useTranslation();
  const today = useToday();
  const { getDaysLeft } = useRecordLabels();
  const { getTreatmentDescription } = useMedicineLabels();
  const [savingSlot, setSavingSlot] = useState<TreatmentSlot | null>(null);
  const treatment = props.treatment;
  const hasStarted = treatment.startOn <= today;
  const daysLeft = hasStarted && treatment.endOn !== null ? getDaysLeft(treatment.endOn) : null;
  const givenSlots = treatment.schedules
    .map((schedule) => {
      return schedule.slot;
    })
    .filter((slot) => {
      return findDose(treatment, slot, today) !== undefined;
    });
  const { isSaving, errorKey, save } = useInlineSave(givenSlots.join());

  return (
    <Card>
      <MedicineCardHeader
        badge={
          daysLeft !== null && (
            <DueBadge
              label={daysLeft === 0 ? t("medicine.lastDay") : t("common.daysLeft", { count: daysLeft })}
              tone="medicine"
            />
          )
        }
        description={getTreatmentDescription(treatment)}
        name={treatment.name}
        onPress={props.onPress}
      />
      {hasStarted && (
        <>
          <Text className="font-rounded-bold text-xs text-foreground-sub">{t("medicine.todaySchedule")}</Text>
          {treatment.schedules.map((schedule) => {
            const handleDosePress = () => {
              setSavingSlot(schedule.slot);
              void save(() => {
                return props.onDosePress(schedule.slot);
              });
            };

            return (
              <DoseRow
                key={schedule.slot}
                dose={findDose(treatment, schedule.slot, today)}
                isDisabled={isSaving}
                isLoading={isSaving && savingSlot === schedule.slot}
                schedule={schedule}
                onPress={handleDosePress}
              />
            );
          })}
          {errorKey !== null && <ErrorMessage message={t(errorKey)} />}
          {givenSlots.length > 0 && (
            <Text className="font-rounded-medium text-[11px] text-foreground-muted">{t("medicine.undoHint")}</Text>
          )}
        </>
      )}
    </Card>
  );
};
