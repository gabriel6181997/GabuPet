import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { VetNoteForm } from "@/components/vet-notes/vet-note-form";
import { useToday } from "@/hooks/use-today";
import { useSelectedPet } from "@/pets/pet-provider";
import { type VetNote } from "@/records/models";
import { useRecords } from "@/records/records-provider";
import { useRecordCreator } from "@/records/use-record-creator";
import { emptyVetNoteForm, type VetNoteFormValues } from "@/records/vet-notes/vet-note-form-schema";

const handleAdded = (note: VetNote) => {
  // 作ったカルテから戻ったときに、作る画面へ戻らないようにする
  router.replace({ pathname: "/vet-notes/[noteId]", params: { noteId: note.id, isNew: "true" } });
};

const NewVetNoteScreen = () => {
  const { t } = useTranslation();
  const today = useToday();
  const pet = useSelectedPet();
  const { vetNotes } = useRecords();
  const { recordId, addRecord } = useRecordCreator(vetNotes, handleAdded);

  const handleSave = (values: VetNoteFormValues) => {
    return addRecord({ ...values, id: recordId, petId: pet.id, createdOn: today });
  };

  return (
    <VetNoteForm
      defaultValues={emptyVetNoteForm}
      isNew
      submitLabel={t("vetNote.create")}
      title={t("vetNote.create")}
      onSave={handleSave}
    />
  );
};

export default NewVetNoteScreen;
