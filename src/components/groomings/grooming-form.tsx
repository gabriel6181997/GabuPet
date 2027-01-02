import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { FormChipGroup } from "@/components/form/form-chip-group";
import { FormDateField } from "@/components/form/form-date-field";
import { FormTextField } from "@/components/form/form-text-field";
import { FormToggleRow } from "@/components/form/form-toggle-row";
import { RecordFormScreen } from "@/components/records/record-form-screen";
import { useToday } from "@/hooks/use-today";
import { useReminderTimeText } from "@/notifications/use-reminder-time-text";
import {
  createGroomingFormSchema,
  type GroomingFormInput,
  type GroomingFormValues,
} from "@/records/groomings/grooming-form-schema";
import { groomingKinds } from "@/records/groomings/grooming-list";
import { usePetRecords } from "@/records/use-pet-records";
import { useRecordLabels } from "@/records/use-record-labels";
import { type DeleteErrorKey, type SaveErrorKey } from "@/supabase/request-error";
import { addDays } from "@/utils/date";
import { submitForm } from "@/utils/submit-form";

type GroomingFormProps = {
  title: string;
  defaultValues: GroomingFormInput;
  /** 編集している記録。同じ日の記録があるかを確かめるときに、自分を除く */
  recordId?: string;
  onSave: (values: GroomingFormValues) => Promise<SaveErrorKey | null>;
  onDelete?: () => Promise<DeleteErrorKey | null>;
};

/** お手入れの記録と編集（35） */
export const GroomingForm = (props: GroomingFormProps) => {
  const { t } = useTranslation();
  const reminderTime = useReminderTimeText();
  const today = useToday();
  const { getGroomingLabel } = useRecordLabels();
  const { groomings } = usePetRecords();
  const others = groomings.filter((record) => {
    return record.id !== props.recordId;
  });
  const form = useForm({
    resolver: zodResolver(createGroomingFormSchema(others)),
    defaultValues: props.defaultValues,
    mode: "onTouched",
  });
  const doneOn = useWatch({ control: form.control, name: "doneOn" });

  const handleSubmit = () => {
    void submitForm(form, props.onSave);
  };

  return (
    <RecordFormScreen control={form.control} title={props.title} onDelete={props.onDelete} onSubmit={handleSubmit}>
      <FormChipGroup
        control={form.control}
        deps={["doneOn"]}
        label={t("grooming.item")}
        name="kind"
        options={groomingKinds.map((kind) => {
          return { value: kind, label: getGroomingLabel(kind) };
        })}
      />
      <FormDateField
        control={form.control}
        deps={["nextDueOn"]}
        label={t("grooming.dateDone")}
        maximumDate={today}
        name="doneOn"
      />
      <FormDateField
        control={form.control}
        isOptional
        label={t("grooming.nextDueDateOptional")}
        minimumDate={addDays(doneOn ?? today, 1)}
        name="nextDueOn"
      />
      <FormToggleRow
        control={form.control}
        description={t("medicine.onTheDayAt", { time: reminderTime })}
        name="isReminderEnabled"
        title={t("grooming.remindOnDueDate")}
      />
      <FormTextField control={form.control} label={t("common.notesOptional")} name="notes" />
    </RecordFormScreen>
  );
};
