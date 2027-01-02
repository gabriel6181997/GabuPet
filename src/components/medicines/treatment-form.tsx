import { zodResolver } from "@hookform/resolvers/zod";
import { type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { FormDateField } from "@/components/form/form-date-field";
import { FormMultiChipGroup } from "@/components/form/form-multi-chip-group";
import { FormTextField } from "@/components/form/form-text-field";
import { FormToggleRow } from "@/components/form/form-toggle-row";
import { TreatmentTimes } from "@/components/medicines/treatment-times";
import { RecordFormScreen } from "@/components/records/record-form-screen";
import { useToday } from "@/hooks/use-today";
import { useFormatters } from "@/i18n/use-formatters";
import {
  type TreatmentFormInput,
  treatmentFormSchema,
  type TreatmentFormValues,
} from "@/records/medicines/treatment-form-schema";
import { treatmentSlots } from "@/records/medicines/treatment-schedule";
import { useMedicineLabels } from "@/records/medicines/use-medicine-labels";
import { type DeleteErrorKey, type SaveErrorKey } from "@/supabase/request-error";
import { type DateString } from "@/utils/date";
import { submitForm } from "@/utils/submit-form";

type TreatmentFormProps = {
  title: string;
  defaultValues: TreatmentFormInput;
  /** 予防薬・治療薬の切り替え。追加のときだけ出す */
  header?: ReactNode;
  onSave: (values: TreatmentFormValues) => Promise<SaveErrorKey | null>;
  onDelete?: () => Promise<DeleteErrorKey | null>;
};

/** 治療薬の追加と編集（17） */
export const TreatmentForm = (props: TreatmentFormProps) => {
  const { t } = useTranslation();
  const today = useToday();
  const { formatRecentDate, formatTime } = useFormatters();
  const { getSlotLabel } = useMedicineLabels();
  const form = useForm({
    resolver: zodResolver(treatmentFormSchema),
    defaultValues: props.defaultValues,
    mode: "onTouched",
  });
  const control = form.control;
  const [slots, times, startOn] = useWatch({ control, name: ["slots", "times", "startOn"] });
  // 朝8:00・夜20:00
  const reminderTimes = slots
    .map((slot) => {
      return t("medicine.slotAt", { slot: getSlotLabel(slot), time: formatTime(times[slot]) });
    })
    .join(t("common.separator"));

  // 2つ並べる狭い欄なので、年を省いた日付にする
  const formatNarrowDate = (date: DateString) => {
    return formatRecentDate(date, today);
  };

  const handleSubmit = () => {
    void submitForm(form, props.onSave);
  };

  return (
    <RecordFormScreen control={control} title={props.title} onDelete={props.onDelete} onSubmit={handleSubmit}>
      {props.header}
      <FormTextField control={control} label={t("medicine.name")} name="name" />
      <FormTextField control={control} hint={t("medicine.doseHint")} label={t("medicine.dose")} name="dose" />
      <FormMultiChipGroup
        control={control}
        label={t("medicine.when")}
        name="slots"
        options={treatmentSlots.map((slot) => {
          return { value: slot, label: getSlotLabel(slot) };
        })}
      />
      <TreatmentTimes control={control} slots={slots} />
      <View className="flex-row gap-3">
        <FormDateField
          className="flex-1"
          control={control}
          deps={["endOn"]}
          formatValue={formatNarrowDate}
          label={t("medicine.startDate")}
          name="startOn"
        />
        <FormDateField
          className="flex-1"
          control={control}
          formatValue={formatNarrowDate}
          isOptional
          label={t("medicine.endDateOptional")}
          minimumDate={startOn ?? undefined}
          placeholder={t("common.notSet")}
          name="endOn"
        />
      </View>
      <FormToggleRow
        control={control}
        description={reminderTimes === "" ? undefined : reminderTimes}
        name="isReminderEnabled"
        title={t("medicine.remindAtDoseTimes")}
      />
      <FormTextField control={control} label={t("common.notesOptional")} name="notes" />
    </RecordFormScreen>
  );
};
