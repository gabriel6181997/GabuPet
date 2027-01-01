import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { RecordsGate } from "@/components/records/records-gate";
import { NotFound } from "@/components/ui/not-found";
import { VisitForm } from "@/components/vet-notes/visit-form";
import { useToday } from "@/hooks/use-today";
import { type VetVisit } from "@/records/models";
import { useRecords } from "@/records/records-provider";
import { useRecordCreator } from "@/records/use-record-creator";
import { useVetNote } from "@/records/vet-notes/use-vet-note";
import { useVisitWeight } from "@/records/vet-notes/use-visit-weight";
import { createVisitForm, toVetVisit, type VisitFormValues } from "@/records/vet-notes/visit-form-schema";

const handleAdded = (record: VetVisit) => {
  router.dismissTo({ pathname: "/vet-notes/[noteId]", params: { noteId: record.vetNoteId } });
};

const NewVisitScreen = () => {
  const { t } = useTranslation();
  const { noteId } = useLocalSearchParams<{ noteId: string }>();
  const today = useToday();
  const { vetVisits } = useRecords();
  const { recordId, addRecord } = useRecordCreator(vetVisits, handleAdded);
  const { syncWeight } = useVisitWeight();
  const { detail } = useVetNote(noteId);
  const [defaultValues] = useState(() => {
    return createVisitForm(today);
  });

  if (!detail) {
    return (
      <RecordsGate kinds={["vetNotes"]} screenTitle={t("vetNote.visit.log")}>
        <NotFound />
      </RecordsGate>
    );
  }

  const handleSave = (values: VisitFormValues) => {
    const visit = toVetVisit({ id: recordId, petId: detail.note.petId, vetNoteId: noteId }, values);

    return addRecord(visit, () => {
      // 前に押したときに体重だけ届いていて、そのあとオフにしたこともあるので、オフなら必ず消す
      return syncWeight(visit, values.isAddedToWeights, true);
    });
  };

  return (
    <VisitForm defaultValues={defaultValues} note={detail.note} title={t("vetNote.visit.log")} onSave={handleSave} />
  );
};

export default NewVisitScreen;
