import { randomUUID } from "expo-crypto";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { VetNoteForm } from "@/components/vet-notes/vet-note-form";
import { useToday } from "@/hooks/use-today";
import { useSelectedPet } from "@/pets/pet-provider";
import { useRecords } from "@/records/records-provider";
import { emptyVetNoteForm, type VetNoteFormValues } from "@/records/vet-notes/vet-note-form-schema";

const NewVetNoteScreen = () => {
  const { t } = useTranslation();
  const today = useToday();
  const pet = useSelectedPet();
  const { vetNotes } = useRecords();

  const handleSave = (values: VetNoteFormValues) => {
    const noteId = randomUUID();

    vetNotes.add({ ...values, id: noteId, petId: pet.id, createdOn: today });
    // 作ったカルテから戻ったときに、作る画面へ戻らないようにする
    router.replace({ pathname: "/vet-notes/[noteId]", params: { noteId, isNew: "true" } });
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
