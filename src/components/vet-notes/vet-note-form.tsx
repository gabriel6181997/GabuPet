import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { FormTextField } from "@/components/form/form-text-field";
import { RecordFormScreen } from "@/components/records/record-form-screen";
import { Paragraph } from "@/components/ui/paragraph";
import { QuestionFields } from "@/components/vet-notes/question-fields";
import { useHasFormErrors } from "@/hooks/use-has-form-errors";
import {
  type VetNoteFormInput,
  vetNoteFormSchema,
  type VetNoteFormValues,
} from "@/records/vet-notes/vet-note-form-schema";

type VetNoteFormProps = {
  title: string;
  submitLabel: string;
  defaultValues: VetNoteFormInput;
  /** 新しく作るときだけ、カルテの説明を出す */
  isNew?: boolean;
  /** 質問を書き足すために開いたとき。最後の質問の欄にカーソルを置く */
  isAddingQuestion?: boolean;
  onSave: (values: VetNoteFormValues) => void;
};

/** カルテを作る・編集（22）。カルテの削除は、カルテの画面の下から行う */
export const VetNoteForm = (props: VetNoteFormProps) => {
  const { t } = useTranslation();
  const form = useForm({
    resolver: zodResolver(vetNoteFormSchema),
    defaultValues: props.defaultValues,
    mode: "onTouched",
  });
  const hasErrors = useHasFormErrors(form.control);

  const handleSubmit = () => {
    void form.handleSubmit(props.onSave)();
  };

  return (
    <RecordFormScreen hasErrors={hasErrors} submitLabel={props.submitLabel} title={props.title} onSubmit={handleSubmit}>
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
