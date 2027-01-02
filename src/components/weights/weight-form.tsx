import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { FormDateField } from "@/components/form/form-date-field";
import { FormTextField } from "@/components/form/form-text-field";
import { RecordFormScreen } from "@/components/records/record-form-screen";
import { WeightStepper } from "@/components/weights/weight-stepper";
import { useToday } from "@/hooks/use-today";
import { useFormatters } from "@/i18n/use-formatters";
import { usePetRecords } from "@/records/use-pet-records";
import { type WeightFormInput, weightFormSchema, type WeightFormValues } from "@/records/weights/weight-form-schema";
import { findPreviousWeight } from "@/records/weights/weight-list";
import { type DeleteErrorKey, type SaveErrorKey } from "@/supabase/request-error";
import { submitForm } from "@/utils/submit-form";

type WeightFormProps = {
  title: string;
  defaultValues: WeightFormInput;
  /** 編集している記録。前回の体重を探すときに、自分を除く */
  recordId?: string;
  onSave: (values: WeightFormValues) => Promise<SaveErrorKey | null>;
  onDelete?: () => Promise<DeleteErrorKey | null>;
};

/** 体重の記録と編集（19） */
export const WeightForm = (props: WeightFormProps) => {
  const { t } = useTranslation();
  const { formatRecentDate, formatNumber } = useFormatters();
  const today = useToday();
  const { weights } = usePetRecords();
  const form = useForm({
    resolver: zodResolver(weightFormSchema),
    defaultValues: props.defaultValues,
    mode: "onTouched",
  });
  const measuredOn = useWatch({ control: form.control, name: "measuredOn" });
  const others = weights.filter((record) => {
    return record.id !== props.recordId;
  });
  const previous = findPreviousWeight(others, measuredOn ?? today);

  const handleSubmit = () => {
    void submitForm(form, props.onSave);
  };

  return (
    <RecordFormScreen control={form.control} title={props.title} onDelete={props.onDelete} onSubmit={handleSubmit}>
      <WeightStepper
        control={form.control}
        hint={
          previous &&
          t("weight.previous", {
            date: formatRecentDate(previous.measuredOn, today),
            weight: formatNumber(previous.weightKg),
          })
        }
      />
      <FormDateField control={form.control} label={t("weight.dateMeasured")} maximumDate={today} name="measuredOn" />
      <FormTextField
        control={form.control}
        label={t("common.notesOptional")}
        name="notes"
        placeholder={t("weight.notesPlaceholder")}
      />
    </RecordFormScreen>
  );
};
