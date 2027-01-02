import { zodResolver } from "@hookform/resolvers/zod";
import { type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { FormChipGroup } from "@/components/form/form-chip-group";
import { FormDateField } from "@/components/form/form-date-field";
import { FormTextField } from "@/components/form/form-text-field";
import { FormToggleRow } from "@/components/form/form-toggle-row";
import { SeasonFields } from "@/components/medicines/season-fields";
import { RecordFormScreen } from "@/components/records/record-form-screen";
import { ReadOnlyField } from "@/components/ui/read-only-field";
import { useToday } from "@/hooks/use-today";
import { useFormatters } from "@/i18n/use-formatters";
import { useReminderTimeText } from "@/notifications/use-reminder-time-text";
import {
  type PreventiveFormInput,
  preventiveFormSchema,
  type PreventiveFormValues,
  toIntervalMonths,
  toSeason,
} from "@/records/medicines/preventive-form-schema";
import { getNextPreventiveDate } from "@/records/medicines/preventive-schedule";
import { useMedicineLabels } from "@/records/medicines/use-medicine-labels";
import { type DeleteErrorKey, type SaveErrorKey } from "@/supabase/request-error";
import { addDays, type DateString } from "@/utils/date";
import { submitForm } from "@/utils/submit-form";

type PreventiveFormProps = {
  title: string;
  defaultValues: PreventiveFormInput;
  /** 編集のとき、1つ前にあげた日。ないときは null */
  previousGivenOn?: DateString | null;
  /** 予防薬・治療薬の切り替え。追加のときだけ出す */
  header?: ReactNode;
  onSave: (values: PreventiveFormValues) => Promise<SaveErrorKey | null>;
  onDelete?: () => Promise<DeleteErrorKey | null>;
};

const categories = ["heartworm", "flea_tick", "deworming", "other"] as const;
const intervals = ["1", "3", "12"] as const;

/** 予防薬の追加と編集（16） */
export const PreventiveForm = (props: PreventiveFormProps) => {
  const { t } = useTranslation();
  const reminderTime = useReminderTimeText();
  const today = useToday();
  const { formatDate } = useFormatters();
  const { getCategoryLabel, getIntervalOptionLabel } = useMedicineLabels();
  const form = useForm({
    resolver: zodResolver(preventiveFormSchema),
    defaultValues: props.defaultValues,
    mode: "onTouched",
  });
  const control = form.control;
  const [category, givenOn, interval, seasonStartMonth, seasonEndMonth] = useWatch({
    control,
    name: ["category", "givenOn", "interval", "seasonStartMonth", "seasonEndMonth"],
  });
  const isEditing = props.onDelete !== undefined;
  const nextDueOn =
    givenOn &&
    getNextPreventiveDate(givenOn, toIntervalMonths(interval), toSeason(seasonStartMonth, seasonEndMonth), today);

  const getNamePlaceholder = () => {
    if (category === "heartworm") {
      return t("medicine.heartwormPrevention");
    }

    return category === "flea_tick" ? t("medicine.fleaTickPrevention") : undefined;
  };

  const handleSubmit = () => {
    void submitForm(form, props.onSave);
  };

  return (
    <RecordFormScreen control={control} title={props.title} onDelete={props.onDelete} onSubmit={handleSubmit}>
      {props.header}
      <FormChipGroup
        control={control}
        label={t("medicine.preventiveType")}
        name="category"
        options={categories.map((value) => {
          return { value, label: getCategoryLabel(value) };
        })}
      />
      <FormTextField control={control} label={t("medicine.name")} name="name" placeholder={getNamePlaceholder()} />
      {/* 編集で直せるのは、いちばん新しい「あげた記録」だけ。1つ前の記録より前の日にはできない */}
      <FormDateField
        control={control}
        hint={isEditing ? t("medicine.lastGivenHint") : undefined}
        label={isEditing ? t("medicine.lastGivenDate") : t("medicine.dateGiven")}
        maximumDate={today}
        minimumDate={props.previousGivenOn ? addDays(props.previousGivenOn, 1) : undefined}
        name="givenOn"
      />
      <FormChipGroup
        control={control}
        label={t("medicine.interval")}
        name="interval"
        options={intervals.map((value) => {
          return { value, label: getIntervalOptionLabel(toIntervalMonths(value)) };
        })}
      />
      <SeasonFields control={control} />
      {nextDueOn && (
        <ReadOnlyField
          label={t("medicine.nextDueDate")}
          value={t("medicine.autoCalculated", { date: formatDate(nextDueOn) })}
        />
      )}
      <FormToggleRow
        control={control}
        description={t("medicine.onTheDayAt", { time: reminderTime })}
        name="isReminderEnabled"
        title={t("medicine.remindOnDueDate")}
      />
    </RecordFormScreen>
  );
};
