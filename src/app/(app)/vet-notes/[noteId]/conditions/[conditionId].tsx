import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";

import { RecordsGate } from "@/components/records/records-gate";
import { NotFound } from "@/components/ui/not-found";
import { ConditionForm } from "@/components/vet-notes/condition-form";
import { useRecords } from "@/records/records-provider";
import { useRecordEditor } from "@/records/use-record-editor";
import { type ConditionFormValues, toConditionForm } from "@/records/vet-notes/condition-form-schema";
import { useVetNote } from "@/records/vet-notes/use-vet-note";

const EditConditionScreen = () => {
  const { t } = useTranslation();
  const { noteId, conditionId } = useLocalSearchParams<{ noteId: string; conditionId: string }>();
  const { conditions } = useRecords();
  const { detail } = useVetNote(noteId);
  const { record, saveRecord, deleteRecord } = useRecordEditor(conditions, conditionId, {
    pathname: "/vet-notes/[noteId]",
    params: { noteId },
  });

  if (!detail || record?.vetNoteId !== noteId) {
    return (
      <RecordsGate kinds={["vetNotes", "conditions"]} screenTitle={t("vetNote.condition.edit")}>
        <NotFound />
      </RecordsGate>
    );
  }

  const handleSave = (values: ConditionFormValues) => {
    return saveRecord((base) => {
      return { ...base, ...values };
    });
  };

  const handleDelete = () => {
    return deleteRecord();
  };

  return (
    <ConditionForm
      defaultValues={toConditionForm(record)}
      note={detail.note}
      title={t("vetNote.condition.edit")}
      onDelete={handleDelete}
      onSave={handleSave}
    />
  );
};

export default EditConditionScreen;
