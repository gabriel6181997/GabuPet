import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { RecordsGate } from "@/components/records/records-gate";
import { NotFound } from "@/components/ui/not-found";
import { ConditionForm } from "@/components/vet-notes/condition-form";
import { useToday } from "@/hooks/use-today";
import { type ConditionLog } from "@/records/models";
import { useRecords } from "@/records/records-provider";
import { useRecordCreator } from "@/records/use-record-creator";
import { type ConditionFormValues, createConditionForm } from "@/records/vet-notes/condition-form-schema";
import { useVetNote } from "@/records/vet-notes/use-vet-note";

const handleAdded = (record: ConditionLog) => {
  router.dismissTo({ pathname: "/vet-notes/[noteId]", params: { noteId: record.vetNoteId } });
};

const NewConditionScreen = () => {
  const { t } = useTranslation();
  const { noteId } = useLocalSearchParams<{ noteId: string }>();
  const today = useToday();
  const { conditions } = useRecords();
  const { recordId, addRecord } = useRecordCreator(conditions, handleAdded);
  const { detail } = useVetNote(noteId);
  const [defaultValues] = useState(() => {
    return createConditionForm(today, new Date());
  });

  if (!detail) {
    return (
      <RecordsGate kinds={["vetNotes"]} screenTitle={t("vetNote.condition.log")}>
        <NotFound />
      </RecordsGate>
    );
  }

  const handleSave = (values: ConditionFormValues) => {
    return addRecord({ ...values, id: recordId, petId: detail.note.petId, vetNoteId: noteId });
  };

  return (
    <ConditionForm
      defaultValues={defaultValues}
      note={detail.note}
      title={t("vetNote.condition.log")}
      onSave={handleSave}
    />
  );
};

export default NewConditionScreen;
