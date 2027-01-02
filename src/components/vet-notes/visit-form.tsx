import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { FormDateField } from "@/components/form/form-date-field";
import { FormTextField } from "@/components/form/form-text-field";
import { FormToggleRow } from "@/components/form/form-toggle-row";
import { ClinicField } from "@/components/records/clinic-field";
import { RecordFormScreen } from "@/components/records/record-form-screen";
import { NoteLabel } from "@/components/vet-notes/note-label";
import { VisitTestFields } from "@/components/vet-notes/visit-test-fields";
import { useToday } from "@/hooks/use-today";
import { useReminderTimeText } from "@/notifications/use-reminder-time-text";
import { type VetNote } from "@/records/models";
import { type VisitFormInput, visitFormSchema, type VisitFormValues } from "@/records/vet-notes/visit-form-schema";
import { type DeleteErrorKey, type SaveErrorKey } from "@/supabase/request-error";
import { addDays } from "@/utils/date";
import { submitForm } from "@/utils/submit-form";

type VisitFormProps = {
  title: string;
  note: VetNote;
  defaultValues: VisitFormInput;
  onSave: (values: VisitFormValues) => Promise<SaveErrorKey | null>;
  onDelete?: () => Promise<DeleteErrorKey | null>;
};

/** 通院メモの記録と編集（22c） */
export const VisitForm = (props: VisitFormProps) => {
  const { t } = useTranslation();
  const reminderTime = useReminderTimeText();
  const today = useToday();
  const form = useForm({
    resolver: zodResolver(visitFormSchema),
    defaultValues: props.defaultValues,
    mode: "onTouched",
  });
  const control = form.control;
  const visitedOn = useWatch({ control, name: "visitedOn" });

  const handleSubmit = () => {
    void submitForm(form, props.onSave);
  };

  return (
    <RecordFormScreen control={control} title={props.title} onDelete={props.onDelete} onSubmit={handleSubmit}>
      <NoteLabel note={props.note} />
      <FormDateField
        control={control}
        deps={["nextVisitOn"]}
        label={t("vetNote.visit.date")}
        maximumDate={today}
        name="visitedOn"
      />
      <ClinicField control={control} name="clinicName" />
      <VisitTestFields control={control} />
      <FormToggleRow control={control} icon="weight" name="isAddedToWeights" title={t("vetNote.visit.addToWeight")} />
      <FormTextField
        control={control}
        isMultiline
        label={t("vetNote.visit.vetSaidOptional")}
        name="vetSaid"
        placeholder={t("vetNote.visit.vetSaidPlaceholder")}
      />
      <FormDateField
        control={control}
        isOptional
        label={t("vetNote.visit.nextVisitOptional")}
        minimumDate={addDays(visitedOn ?? today, 1)}
        name="nextVisitOn"
      />
      <FormToggleRow
        control={control}
        description={t("vetNote.visit.dayBeforeAt", { time: reminderTime })}
        name="isReminderEnabled"
        title={t("vetNote.visit.remindNextVisit")}
      />
    </RecordFormScreen>
  );
};
