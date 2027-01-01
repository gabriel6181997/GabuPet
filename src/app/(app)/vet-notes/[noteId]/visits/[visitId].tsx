import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";

import { RecordsGate } from "@/components/records/records-gate";
import { NotFound } from "@/components/ui/not-found";
import { VisitForm } from "@/components/vet-notes/visit-form";
import { useRecords } from "@/records/records-provider";
import { useRecordEditor } from "@/records/use-record-editor";
import { useVetNote } from "@/records/vet-notes/use-vet-note";
import { useVisitWeight } from "@/records/vet-notes/use-visit-weight";
import { toVetVisit, toVisitForm, type VisitFormValues } from "@/records/vet-notes/visit-form-schema";
import { toDeleteErrorKey } from "@/supabase/request-error";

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
    return (
      <RecordsGate kinds={["vetNotes", "vetVisits"]} screenTitle={t("vetNote.visit.edit")}>
        <NotFound />
      </RecordsGate>
    );
  }

  const handleSave = (values: VisitFormValues) => {
    const visit = toVetVisit(record, values);

    return saveRecord(visit, () => {
      return syncWeight(visit, values.isAddedToWeights);
    });
  };

  const handleDelete = () => {
    return deleteRecord(async () => {
      return toDeleteErrorKey(await unlinkWeight(visitId));
    });
  };

  // 「体重の記録にも追加」は、体重を読み終えてからでないと、オンかどうかわからない
  return (
    <RecordsGate kinds={["weights"]} screenTitle={t("vetNote.visit.edit")}>
      <VisitForm
        defaultValues={toVisitForm(record, hasLinkedWeight(visitId))}
        note={detail.note}
        title={t("vetNote.visit.edit")}
        onDelete={handleDelete}
        onSave={handleSave}
      />
    </RecordsGate>
  );
};

export default EditVisitScreen;
