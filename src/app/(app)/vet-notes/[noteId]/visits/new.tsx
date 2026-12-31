import { randomUUID } from "expo-crypto";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { NotFound } from "@/components/ui/not-found";
import { VisitForm } from "@/components/vet-notes/visit-form";
import { useToday } from "@/hooks/use-today";
import { useRecords } from "@/records/records-provider";
import { useVetNote } from "@/records/vet-notes/use-vet-note";
import { useVisitWeight } from "@/records/vet-notes/use-visit-weight";
import { createVisitForm, toVetVisit, type VisitFormValues } from "@/records/vet-notes/visit-form-schema";

const NewVisitScreen = () => {
  const { t } = useTranslation();
  const { noteId } = useLocalSearchParams<{ noteId: string }>();
  const today = useToday();
  const { vetVisits } = useRecords();
  const { syncWeight } = useVisitWeight();
  const { detail } = useVetNote(noteId);
  const [defaultValues] = useState(() => {
    return createVisitForm(today);
  });

  if (!detail) {
    return <NotFound />;
  }

  const handleSave = (values: VisitFormValues) => {
    const visit = toVetVisit({ id: randomUUID(), petId: detail.note.petId, vetNoteId: noteId }, values);

    vetVisits.add(visit);
    syncWeight(visit, values.isAddedToWeights);
    router.dismissTo({ pathname: "/vet-notes/[noteId]", params: { noteId } });
  };

  return (
    <VisitForm defaultValues={defaultValues} note={detail.note} title={t("vetNote.visit.log")} onSave={handleSave} />
  );
};

export default NewVisitScreen;
