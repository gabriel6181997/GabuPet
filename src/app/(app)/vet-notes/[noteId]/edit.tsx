import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { RecordsGate } from "@/components/records/records-gate";
import { NotFound } from "@/components/ui/not-found";
import { VetNoteForm } from "@/components/vet-notes/vet-note-form";
import { type VetNote } from "@/records/models";
import { useRecords } from "@/records/records-provider";
import { useRecordEditor } from "@/records/use-record-editor";
import { toVetNoteForm, type VetNoteFormValues } from "@/records/vet-notes/vet-note-form-schema";
import { type SaveErrorKey } from "@/supabase/request-error";

type EditVetNoteFormProps = {
  note: VetNote;
  /** 「聞きたいことを追加」から開いたとき。空の欄を1つ増やしておく */
  isAddingQuestion: boolean;
  onSave: (values: VetNoteFormValues) => Promise<SaveErrorKey | null>;
};

const EditVetNoteForm = (props: EditVetNoteFormProps) => {
  const { t } = useTranslation();
  const [defaultValues] = useState(() => {
    const values = toVetNoteForm(props.note);

    return props.isAddingQuestion ? { ...values, questions: [...values.questions, { body: "" }] } : values;
  });

  return (
    <VetNoteForm
      defaultValues={defaultValues}
      isAddingQuestion={props.isAddingQuestion}
      submitLabel={t("common.saveChanges")}
      title={t("vetNote.editTitle")}
      onSave={props.onSave}
    />
  );
};

const EditVetNoteScreen = () => {
  const { t } = useTranslation();
  const { noteId, hasNewQuestion } = useLocalSearchParams<{ noteId: string; hasNewQuestion?: string }>();
  const { vetNotes } = useRecords();
  const { openedRecord, saveRecord } = useRecordEditor(vetNotes, noteId, "/vet-notes");

  if (!openedRecord) {
    return (
      <RecordsGate kinds={["vetNotes"]} screenTitle={t("vetNote.editTitle")}>
        <NotFound />
      </RecordsGate>
    );
  }

  const handleSave = (values: VetNoteFormValues) => {
    return saveRecord((base) => {
      return { ...base, ...values };
    });
  };

  return (
    <EditVetNoteForm
      key={openedRecord.id}
      isAddingQuestion={hasNewQuestion !== undefined}
      note={openedRecord}
      onSave={handleSave}
    />
  );
};

export default EditVetNoteScreen;
