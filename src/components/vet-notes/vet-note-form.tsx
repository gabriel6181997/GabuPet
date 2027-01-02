import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { FormTextField } from "@/components/form/form-text-field";
import { RecordFormScreen } from "@/components/records/record-form-screen";
import { Paragraph } from "@/components/ui/paragraph";
import { QuestionFields } from "@/components/vet-notes/question-fields";
import {
  type VetNoteFormInput,
  vetNoteFormSchema,
  type VetNoteFormValues,
} from "@/records/vet-notes/vet-note-form-schema";
import { type SaveErrorKey } from "@/supabase/request-error";
import { submitForm } from "@/utils/submit-form";

type VetNoteFormProps = {
  title: string;
  submitLabel: string;
  defaultValues: VetNoteFormInput;
  /** 新しく作るときだけ、カルテの説明を出す */
  isNew?: boolean;
  /** 質問を書き足すために開いたとき。最後の質問の欄にカーソルを置く */
  isAddingQuestion?: boolean;
  onSave: (values: VetNoteFormValues) => Promise<SaveErrorKey | null>;
};

/** カルテを作る・編集（22）。カルテの削除は、カルテの画面の下から行う */
export const VetNoteForm = (props: VetNoteFormProps) => {
  const { t } = useTranslation();
  const form = useForm({
    resolver: zodResolver(vetNoteFormSchema),
    defaultValues: props.defaultValues,
    mode: "onTouched",
  });

  const handleSubmit = () => {
    void submitForm(form, props.onSave);
  };

  return (
    <RecordFormScreen
      control={form.control}
      submitLabel={props.submitLabel}
      title={props.title}
      onSubmit={handleSubmit}
    >
      {props.isNew && <Paragraph text={t("vetNote.createLead")} />}
      <FormTextField
        control={form.control}
        label={t("vetNote.mainConcern")}
        name="mainConcern"
        placeholder={t("vetNote.mainConcernPlaceholder")}
      />
      <QuestionFields
        autoFocusIndex={props.isAddingQuestion ? props.defaultValues.questions.length - 1 : undefined}
        control={form.control}
      />
      {props.isNew && <Paragraph text={t("vetNote.addLater")} variant="note" />}
    </RecordFormScreen>
  );
};
