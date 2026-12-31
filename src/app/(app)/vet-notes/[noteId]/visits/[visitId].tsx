import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";

import { NotFound } from "@/components/ui/not-found";
import { VisitForm } from "@/components/vet-notes/visit-form";
import { useRecords } from "@/records/records-provider";
import { useRecordEditor } from "@/records/use-record-editor";
import { useVetNote } from "@/records/vet-notes/use-vet-note";
import { useVisitWeight } from "@/records/vet-notes/use-visit-weight";
import { toVetVisit, toVisitForm, type VisitFormValues } from "@/records/vet-notes/visit-form-schema";

const EditVisitScreen = () => {
  const { t } = useTranslation();
  const { noteId, visitId } = useLocalSearchParams<{ noteId: string; visitId: string }>();
  const { vetVisits } = useRecords();
  const { hasLinkedWeight, syncWeight, unlinkWeight } = useVisitWeight();
  const { detail } = useVetNote(noteId);
  const { record, saveRecord, deleteRecord } = useRecordEditor(vetVisits, visitId, {
    pathname: "/vet-notes/[noteId]",
    params: { noteId },
  });

  if (!detail || record?.vetNoteId !== noteId) {
    return <NotFound />;
  }

  const handleSave = (values: VisitFormValues) => {
    const visit = toVetVisit(record, values);

    syncWeight(visit, values.isAddedToWeights);
    saveRecord(visit);
  };

  const handleDelete = () => {
    unlinkWeight(visitId);
    deleteRecord();
  };

  return (
    <VisitForm
      defaultValues={toVisitForm(record, hasLinkedWeight(visitId))}
      note={detail.note}
      title={t("vetNote.visit.edit")}
      onDelete={handleDelete}
      onSave={handleSave}
    />
  );
};

export default EditVisitScreen;
