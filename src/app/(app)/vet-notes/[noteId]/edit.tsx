import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { NotFound } from "@/components/ui/not-found";
import { VetNoteForm } from "@/components/vet-notes/vet-note-form";
import { useRecords } from "@/records/records-provider";
import { toVetNoteForm, type VetNoteFormValues } from "@/records/vet-notes/vet-note-form-schema";
import { goBack } from "@/utils/go-back";

const EditVetNoteScreen = () => {
  const { t } = useTranslation();
  // 「聞きたいことを追加」から開いたときは、空の欄を1つ増やしておく
  const { noteId, hasNewQuestion } = useLocalSearchParams<{ noteId: string; hasNewQuestion?: string }>();
  const { vetNotes } = useRecords();
  const note = vetNotes.items.find((other) => {
    return other.id === noteId;
  });
  const [defaultValues] = useState(() => {
    const values = note ? toVetNoteForm(note) : null;

    return values && hasNewQuestion ? { ...values, questions: [...values.questions, { body: "" }] } : values;
  });

  if (!note || !defaultValues) {
    return <NotFound />;
  }

  const handleSave = (values: VetNoteFormValues) => {
    vetNotes.update({ ...note, ...values });
    goBack();
  };

  return (
    <VetNoteForm
      defaultValues={defaultValues}
      isAddingQuestion={hasNewQuestion !== undefined}
      submitLabel={t("common.saveChanges")}
      title={t("vetNote.editTitle")}
      onSave={handleSave}
    />
  );
};

export default EditVetNoteScreen;
