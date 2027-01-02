import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { FormChipGroup } from "@/components/form/form-chip-group";
import { FormDateField } from "@/components/form/form-date-field";
import { FormTextField } from "@/components/form/form-text-field";
import { RecordFormScreen } from "@/components/records/record-form-screen";
import { ConditionLevelField } from "@/components/vet-notes/condition-level-field";
import { NoteLabel } from "@/components/vet-notes/note-label";
import { useToday } from "@/hooks/use-today";
import { type VetNote } from "@/records/models";
import {
  type ConditionFormInput,
  conditionFormSchema,
  type ConditionFormValues,
} from "@/records/vet-notes/condition-form-schema";
import { type DeleteErrorKey, type SaveErrorKey } from "@/supabase/request-error";
import { submitForm } from "@/utils/submit-form";

type ConditionFormProps = {
  title: string;
  note: VetNote;
  defaultValues: ConditionFormInput;
  onSave: (values: ConditionFormValues) => Promise<SaveErrorKey | null>;
  onDelete?: () => Promise<DeleteErrorKey | null>;
};

/** 体調の記録と編集（22b） */
export const ConditionForm = (props: ConditionFormProps) => {
  const { t } = useTranslation();
  const today = useToday();
  const form = useForm({
    resolver: zodResolver(conditionFormSchema),
    defaultValues: props.defaultValues,
    mode: "onTouched",
  });

  const handleSubmit = () => {
    void submitForm(form, props.onSave);
  };

  return (
    <RecordFormScreen control={form.control} title={props.title} onDelete={props.onDelete} onSubmit={handleSubmit}>
      <NoteLabel note={props.note} />
      <FormDateField control={form.control} label={t("common.date")} maximumDate={today} name="loggedOn" />
      <FormChipGroup
        control={form.control}
        label={t("vetNote.condition.timeOfDay")}
        name="period"
        options={[
          { value: "am", label: t("common.am") },
          { value: "pm", label: t("common.pm") },
        ]}
      />
      <ConditionLevelField control={form.control} label={t("vetNote.condition.energy")} name="energy" />
      <ConditionLevelField control={form.control} label={t("vetNote.condition.appetite")} name="appetite" />
      <FormTextField control={form.control} isMultiline label={t("vetNote.condition.notesOptional")} name="notes" />
    </RecordFormScreen>
  );
};
