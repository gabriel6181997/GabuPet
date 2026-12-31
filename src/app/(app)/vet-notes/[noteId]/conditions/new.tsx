import { randomUUID } from "expo-crypto";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { NotFound } from "@/components/ui/not-found";
import { ConditionForm } from "@/components/vet-notes/condition-form";
import { useToday } from "@/hooks/use-today";
import { useRecords } from "@/records/records-provider";
import { type ConditionFormValues, createConditionForm } from "@/records/vet-notes/condition-form-schema";
import { useVetNote } from "@/records/vet-notes/use-vet-note";

const NewConditionScreen = () => {
  const { t } = useTranslation();
  const { noteId } = useLocalSearchParams<{ noteId: string }>();
  const today = useToday();
  const { conditions } = useRecords();
  const { detail } = useVetNote(noteId);
  const [defaultValues] = useState(() => {
    return createConditionForm(today, new Date());
  });

  if (!detail) {
    return <NotFound />;
  }

  const handleSave = (values: ConditionFormValues) => {
    conditions.add({ ...values, id: randomUUID(), petId: detail.note.petId, vetNoteId: noteId });
    router.dismissTo({ pathname: "/vet-notes/[noteId]", params: { noteId } });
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
